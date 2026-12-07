import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { Admin, toPublicAdmin } from "./admin.model";
import {
  verifySigninOtpSchema,
  resendSigninOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./admin.validation";
import { signAdminToken } from "../../utils/token";
import { sendOtpMail, type OtpPurpose } from "../../utils/mailer";

export const OTP_VALID_MINUTES = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 30;
const OTP_MAX_ATTEMPTS = 5;
const BCRYPT_ROUNDS = 12;

// "signin" = 2-step sign-in, "reset" = forgot password.
// Each has its own fields on the Admin so the two flows never overwrite each other.
export type OtpKind = "signin" | "reset";

const PURPOSES: Record<OtpKind, OtpPurpose> = {
  signin: {
    heading: "Admin sign-in verification",
    action: "sign in to your admin account",
  },
  reset: {
    heading: "Reset your admin password",
    action: "reset your admin password",
  },
};

const fields = (kind: OtpKind) => ({
  hash: `${kind}OtpHash`,
  expiresAt: `${kind}OtpExpiresAt`,
  sentAt: `${kind}OtpSentAt`,
  attempts: `${kind}OtpAttempts`,
});

// fields to load when working with a pending OTP of this kind
const selectFor = (kind: OtpKind) => {
  const f = fields(kind);
  return `+${f.hash} +${f.expiresAt} +${f.sentAt} +${f.attempts}`;
};

const zodMessage = (issues: { path: PropertyKey[]; message: string }[]) =>
  issues.map((i) => i.message).join("; ");

// HMAC (keyed with JWT_SECRET, bound to the admin id + purpose) so a code for one flow can't be used in another
const hashOtp = (adminId: string, kind: OtpKind, otp: string) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET ?? "")
    .update(`${adminId}:${kind}:${otp}`)
    .digest("hex");

const safeEqualHex = (a: string, b: string) => {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AdminDocAny = any;

const clearOtp = (admin: AdminDocAny, kind: OtpKind) => {
  const f = fields(kind);
  admin[f.hash] = undefined;
  admin[f.expiresAt] = undefined;
  admin[f.sentAt] = undefined;
  admin[f.attempts] = 0;
};

/**
 * Creates an OTP, stores its hash on the admin and emails it.
 * Returns "cooldown" when one was sent less than OTP_RESEND_COOLDOWN_SECONDS ago
 * (that earlier OTP is still valid, so nothing new is sent).
 * The admin must be loaded with `+<kind>OtpSentAt` selected.
 */
export const issueOtp = async (
  admin: AdminDocAny,
  kind: OtpKind,
): Promise<"sent" | "cooldown" | "failed"> => {
  const f = fields(kind);

  const sentAt: Date | undefined = admin[f.sentAt];
  if (
    sentAt &&
    Date.now() - sentAt.getTime() < OTP_RESEND_COOLDOWN_SECONDS * 1000
  ) {
    return "cooldown";
  }

  const otp = String(crypto.randomInt(100000, 1000000));

  admin[f.hash] = hashOtp(String(admin._id), kind, otp);
  admin[f.expiresAt] = new Date(Date.now() + OTP_VALID_MINUTES * 60_000);
  admin[f.sentAt] = new Date();
  admin[f.attempts] = 0;
  await admin.save();

  try {
    await sendOtpMail(admin.email, otp, OTP_VALID_MINUTES, PURPOSES[kind]);
  } catch (err) {
    console.error(`${kind} OTP mail failed:`, err);
    clearOtp(admin, kind);
    await admin.save();
    return "failed";
  }
  return "sent";
};

/**
 * Checks a submitted OTP against the stored one.
 * Returns an error response to send, or null when the OTP is valid
 * (the caller then applies its action and clears the OTP).
 */
const checkOtp = async (
  admin: AdminDocAny,
  kind: OtpKind,
  otp: string,
): Promise<{ status: number; message: string } | null> => {
  const f = fields(kind);
  const hash: string | undefined = admin[f.hash];
  const expiresAt: Date | undefined = admin[f.expiresAt];

  if (!hash || !expiresAt || expiresAt.getTime() < Date.now()) {
    if (hash) {
      clearOtp(admin, kind);
      await admin.save();
    }
    return {
      status: 400,
      message: "OTP expired or not requested. Please request a new OTP.",
    };
  }

  if ((admin[f.attempts] ?? 0) >= OTP_MAX_ATTEMPTS) {
    clearOtp(admin, kind);
    await admin.save();
    return {
      status: 429,
      message: "Too many wrong attempts. Please request a new OTP.",
    };
  }

  if (!safeEqualHex(hash, hashOtp(String(admin._id), kind, otp))) {
    admin[f.attempts] = (admin[f.attempts] ?? 0) + 1;
    const left = OTP_MAX_ATTEMPTS - admin[f.attempts];
    if (left <= 0) clearOtp(admin, kind);
    await admin.save();
    return {
      status: 400,
      message:
        left > 0
          ? `Invalid OTP. ${left} attempt${left === 1 ? "" : "s"} left.`
          : "Too many wrong attempts. Please request a new OTP.",
    };
  }

  return null;
};

/**
 * SIGN-IN STEP 2 — POST /admin-auth/signin/verify-otp   body: { email, otp }
 * The token is issued only if the OTP is valid.
 */
export const verifySigninOtp = async (req: Request, res: Response) => {
  const parsed = verifySigninOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ success: false, message: zodMessage(parsed.error.issues) });
    return;
  }
  const { email, otp } = parsed.data;

  const admin = await Admin.findOne({ email }).select(selectFor("signin"));
  if (!admin || admin.status !== "active") {
    // same message as an expired OTP so valid emails aren't revealed
    res.status(400).json({
      success: false,
      message: "OTP expired or not requested. Please request a new OTP.",
    });
    return;
  }

  const problem = await checkOtp(admin, "signin", otp);
  if (problem) {
    res
      .status(problem.status)
      .json({ success: false, message: problem.message });
    return;
  }

  // OTP is valid: use it up and sign the admin in
  clearOtp(admin, "signin");
  await admin.save();

  const token = signAdminToken({ sub: String(admin._id), role: admin.role });
  res.json({
    success: true,
    statusCode: 200,
    message: "Login successful",
    token,
    data: toPublicAdmin(admin),
  });
};

/**
 * POST /admin-auth/signin/resend-otp   body: { email }
 * Only does something while a sign-in OTP is pending (i.e. after a correct password),
 * so it can't be used to spam emails to arbitrary addresses.
 */
export const resendSigninOtp = async (req: Request, res: Response) => {
  const parsed = resendSigninOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ success: false, message: zodMessage(parsed.error.issues) });
    return;
  }
  const { email } = parsed.data;

  const admin = await Admin.findOne({ email }).select(selectFor("signin"));

  const generic = () =>
    res.json({
      success: true,
      statusCode: 200,
      message: "If a sign-in is pending, a new OTP has been sent.",
      resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });

  const pending = admin ? (admin as AdminDocAny).signinOtpHash : undefined;
  if (!admin || admin.status !== "active" || !pending) {
    generic();
    return;
  }

  const result = await issueOtp(admin, "signin");
  if (result === "failed") {
    res.status(500).json({
      success: false,
      message: "Could not send OTP email. Please try again later.",
    });
    return;
  }
  generic();
};

/**
 * FORGOT PASSWORD STEP 1 — POST /admin-auth/forgot-password   body: { email }
 * Same response whether or not the account exists (no email enumeration).
 */
export const forgotPassword = async (req: Request, res: Response) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ success: false, message: zodMessage(parsed.error.issues) });
    return;
  }
  const { email } = parsed.data;

  const generic = () =>
    res.json({
      success: true,
      statusCode: 200,
      message: "If an account with this email exists, an OTP has been sent.",
      resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });

  const admin = await Admin.findOne({ email }).select(selectFor("reset"));
  if (!admin || admin.status !== "active") {
    generic();
    return;
  }

  const result = await issueOtp(admin, "reset");
  if (result === "failed") {
    res.status(500).json({
      success: false,
      message: "Could not send OTP email. Please try again later.",
    });
    return;
  }
  generic();
};

/**
 * FORGOT PASSWORD STEP 2 — POST /admin-auth/reset-password   body: { email, otp, newPassword }
 */
export const resetPassword = async (req: Request, res: Response) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ success: false, message: zodMessage(parsed.error.issues) });
    return;
  }
  const { email, otp, newPassword } = parsed.data;

  const admin = await Admin.findOne({ email }).select(
    `+password ${selectFor("reset")} ${selectFor("signin")}`,
  );
  if (!admin || admin.status !== "active") {
    res.status(400).json({
      success: false,
      message: "OTP expired or not requested. Please request a new OTP.",
    });
    return;
  }

  const problem = await checkOtp(admin, "reset", otp);
  if (problem) {
    res
      .status(problem.status)
      .json({ success: false, message: problem.message });
    return;
  }

  if (await bcrypt.compare(newPassword, admin.password)) {
    res.status(400).json({
      success: false,
      message: "New password must be different from the current one",
    });
    return;
  }

  admin.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  // invalidate every token issued before the reset
  admin.credentialsChangedAt = new Date();
  clearOtp(admin, "reset");
  clearOtp(admin, "signin");
  await admin.save();

  res.json({
    success: true,
    statusCode: 200,
    message: "Password reset successfully. Please sign in.",
  });
};
