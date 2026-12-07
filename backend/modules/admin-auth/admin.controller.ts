import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { Admin, toPublicAdmin } from "./admin.model";
import {
  signinSchema,
  changeCredentialsSchema,
  verifyOtpSchema,
} from "./admin.validation";
import { signAdminToken } from "../../utils/token";
import { sendOtpMail } from "../../utils/mailer";
import {
  issueOtp,
  OTP_VALID_MINUTES as SIGNIN_OTP_VALID_MINUTES,
  OTP_RESEND_COOLDOWN_SECONDS as SIGNIN_OTP_RESEND_SECONDS,
} from "./admin.otp";

const BCRYPT_ROUNDS = 12;
// Compared against when the email doesn't exist, so response time doesn't reveal valid emails.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_ROUNDS);

const OTP_VALID_MINUTES = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 30;
const OTP_MAX_ATTEMPTS = 5;

// fields to load when working with a pending OTP
const PENDING_FIELDS =
  "+password +pendingOtpHash +pendingOtpExpiresAt +pendingOtpSentAt +pendingOtpAttempts +pendingNewEmail +pendingNewPasswordHash";

const zodMessage = (issues: { path: PropertyKey[]; message: string }[]) =>
  issues.map((i) => i.message).join("; ");

// HMAC (keyed with JWT_SECRET, bound to the admin id) so a leaked DB row can't be brute-forced offline easily
const hashOtp = (adminId: string, otp: string) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET ?? "")
    .update(`${adminId}:${otp}`)
    .digest("hex");

const safeEqualHex = (a: string, b: string) => {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

type AdminWithPending = {
  pendingOtpHash?: string | null;
  pendingOtpExpiresAt?: Date | null;
  pendingOtpSentAt?: Date | null;
  pendingOtpAttempts?: number | null;
  pendingNewEmail?: string | null;
  pendingNewPasswordHash?: string | null;
};

const clearPending = (admin: AdminWithPending) => {
  admin.pendingOtpHash = undefined;
  admin.pendingOtpExpiresAt = undefined;
  admin.pendingOtpSentAt = undefined;
  admin.pendingOtpAttempts = 0;
  admin.pendingNewEmail = undefined;
  admin.pendingNewPasswordHash = undefined;
};

export const signin = async (req: Request, res: Response) => {
  const parsed = signinSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ success: false, message: zodMessage(parsed.error.issues) });
    return;
  }

  const { email, password } = parsed.data;
  const admin = await Admin.findOne({ email }).select(
    "+password +signinOtpSentAt",
  );

  const ok = await bcrypt.compare(password, admin?.password ?? DUMMY_HASH);
  if (!admin || !ok || admin.status !== "active") {
    // one generic message for wrong email / wrong password / disabled account
    res
      .status(401)
      .json({ success: false, message: "Invalid email or password" });
    return;
  }

  // STEP 1 of 2-step sign-in: password is correct, so email an OTP.
  // The token is issued only after POST /admin-auth/signin/verify-otp succeeds.
  const otpResult = await issueOtp(admin, "signin");
  if (otpResult === "failed") {
    res.status(500).json({
      success: false,
      message: "Could not send OTP email. Please try again later.",
    });
    return;
  }

  res.json({
    success: true,
    statusCode: 200,
    message: `OTP sent to ${maskEmail(admin.email)}`,
    requiresOtp: true,
    maskedEmail: maskEmail(admin.email),
    expiresInSeconds: SIGNIN_OTP_VALID_MINUTES * 60,
    resendAfterSeconds: SIGNIN_OTP_RESEND_SECONDS,
  });
};

export const me = async (req: Request, res: Response) => {
  // req.admin is attached by requireAdmin
  res.json({ success: true, data: toPublicAdmin(req.admin!) });
};

/**
 * STEP 1 — POST /admin-auth/change-credentials/request-otp
 * Verifies the current password, stores the pending change and emails a 6-digit OTP
 * to the admin's CURRENT email address.
 */
export const requestChangeOtp = async (req: Request, res: Response) => {
  const parsed = changeCredentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ success: false, message: zodMessage(parsed.error.issues) });
    return;
  }

  const { currentPassword, newEmail, newPassword } = parsed.data;
  const admin = await Admin.findById(req.admin!._id).select(PENDING_FIELDS);
  if (!admin) {
    res.status(401).json({ success: false, message: "Unauthorized" });
    return;
  }

  if (!(await bcrypt.compare(currentPassword, admin.password))) {
    res
      .status(400)
      .json({ success: false, message: "Current password is incorrect" });
    return;
  }

  // resend cooldown
  if (admin.pendingOtpSentAt) {
    const waitMs =
      OTP_RESEND_COOLDOWN_SECONDS * 1000 -
      (Date.now() - admin.pendingOtpSentAt.getTime());
    if (waitMs > 0) {
      res.status(429).json({
        success: false,
        message: `Please wait ${Math.ceil(waitMs / 1000)}s before requesting another OTP`,
      });
      return;
    }
  }

  const emailChanged = !!newEmail && newEmail !== admin.email;
  if (emailChanged) {
    const taken = await Admin.exists({
      email: newEmail,
      _id: { $ne: admin._id },
    });
    if (taken) {
      res
        .status(409)
        .json({ success: false, message: "That email is already in use" });
      return;
    }
  }

  const otp = String(crypto.randomInt(100000, 1000000));

  admin.pendingOtpHash = hashOtp(String(admin._id), otp);
  admin.pendingOtpExpiresAt = new Date(Date.now() + OTP_VALID_MINUTES * 60_000);
  admin.pendingOtpSentAt = new Date();
  admin.pendingOtpAttempts = 0;
  admin.pendingNewEmail = emailChanged ? newEmail : undefined;
  // hash now so the plaintext password is never stored
  admin.pendingNewPasswordHash = newPassword
    ? await bcrypt.hash(newPassword, BCRYPT_ROUNDS)
    : undefined;
  await admin.save();

  try {
    await sendOtpMail(admin.email, otp, OTP_VALID_MINUTES);
  } catch (err) {
    console.error("OTP mail failed:", err);
    clearPending(admin);
    await admin.save();
    res.status(500).json({
      success: false,
      message: "Could not send OTP email. Please try again later.",
    });
    return;
  }

  res.json({
    success: true,
    statusCode: 200,
    message: `OTP sent to ${maskEmail(admin.email)}`,
    expiresInSeconds: OTP_VALID_MINUTES * 60,
    resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
  });
};

const maskEmail = (email: string) => {
  const [user, domain] = email.split("@");
  if (!user || !domain) return email;
  return `${user.slice(0, 2)}${"*".repeat(Math.max(user.length - 2, 1))}@${domain}`;
};

/**
 * STEP 2 — PUT /admin-auth/change-credentials   body: { otp }
 * Verifies the OTP and applies the change stored in step 1.
 */
export const changeCredentials = async (req: Request, res: Response) => {
  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ success: false, message: zodMessage(parsed.error.issues) });
    return;
  }

  const { otp } = parsed.data;
  const admin = await Admin.findById(req.admin!._id).select(PENDING_FIELDS);
  if (!admin) {
    res.status(401).json({ success: false, message: "Unauthorized" });
    return;
  }

  if (
    !admin.pendingOtpHash ||
    !admin.pendingOtpExpiresAt ||
    admin.pendingOtpExpiresAt.getTime() < Date.now()
  ) {
    if (admin.pendingOtpHash) {
      clearPending(admin);
      await admin.save();
    }
    res.status(400).json({
      success: false,
      message: "OTP expired or not requested. Please request a new OTP.",
    });
    return;
  }

  if ((admin.pendingOtpAttempts ?? 0) >= OTP_MAX_ATTEMPTS) {
    clearPending(admin);
    await admin.save();
    res.status(429).json({
      success: false,
      message: "Too many wrong attempts. Please request a new OTP.",
    });
    return;
  }

  if (!safeEqualHex(admin.pendingOtpHash, hashOtp(String(admin._id), otp))) {
    admin.pendingOtpAttempts = (admin.pendingOtpAttempts ?? 0) + 1;
    const left = OTP_MAX_ATTEMPTS - admin.pendingOtpAttempts;
    if (left <= 0) clearPending(admin);
    await admin.save();
    res.status(400).json({
      success: false,
      message:
        left > 0
          ? `Invalid OTP. ${left} attempt${left === 1 ? "" : "s"} left.`
          : "Too many wrong attempts. Please request a new OTP.",
    });
    return;
  }

  // ---- OTP is valid: apply the stored change ----
  if (admin.pendingNewEmail && admin.pendingNewEmail !== admin.email) {
    const taken = await Admin.exists({
      email: admin.pendingNewEmail,
      _id: { $ne: admin._id },
    });
    if (taken) {
      clearPending(admin);
      await admin.save();
      res
        .status(409)
        .json({ success: false, message: "That email is already in use" });
      return;
    }
    admin.email = admin.pendingNewEmail;
  }
  if (admin.pendingNewPasswordHash) {
    admin.password = admin.pendingNewPasswordHash;
  }
  clearPending(admin);
  // invalidate every token issued before this change; the response carries a fresh one
  admin.credentialsChangedAt = new Date();
  await admin.save();

  const token = signAdminToken({ sub: String(admin._id), role: admin.role });
  res.json({
    success: true,
    statusCode: 200,
    message: "Credentials updated successfully",
    token,
    data: toPublicAdmin(admin),
  });
};
