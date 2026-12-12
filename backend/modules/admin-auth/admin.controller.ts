import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { Admin, toPublicAdmin } from "./admin.model";
import {
  changeCredentialsSchema,
  emailOnlySchema,
  requestChangeSchema,
  resetPasswordSchema,
  signinSchema,
  verifySigninSchema,
} from "./admin.validation";
import {
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_VALID_MINUTES,
  checkOtp,
  clearOtp,
  issueOtp,
  maskEmail,
  otpSelect,
} from "./admin.otp";
import { signAdminToken } from "../../utils/token";

const BCRYPT_ROUNDS = 12;
// compared against when the email doesn't exist, so response time doesn't reveal valid emails
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_ROUNDS);

const fail = (res: Response, status: number, message: string): void => {
  res.status(status).json({ success: false, message });
};

const zodMessage = (issues: { message: string }[]) =>
  issues.map((i) => i.message).join("; ");

const OTP_GONE = "OTP expired or not requested. Please request a new OTP.";
const MAIL_FAILED = "Could not send OTP email. Please try again later.";

const sendSession = (res: Response, admin: any, message: string): void => {
  const token = signAdminToken({ sub: String(admin._id), role: admin.role });
  res.json({
    success: true,
    statusCode: 200,
    message,
    token,
    data: toPublicAdmin(admin),
  });
};

// ---------------------------------------------------------------------------
// 2-step sign-in
//   STEP 1  POST /admin-auth/signin             { email, password }  -> emails OTP
//   STEP 2  POST /admin-auth/signin/verify-otp  { email, otp }       -> token
// ---------------------------------------------------------------------------
export const signin = async (req: Request, res: Response): Promise<void> => {
  const parsed = signinSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, zodMessage(parsed.error.issues));
  const { email, password } = parsed.data;

  const admin: any = await Admin.findOne({ email }).select(
    `+password ${otpSelect("signin")}`,
  );
  const ok = await bcrypt.compare(password, admin?.password ?? DUMMY_HASH);
  // one generic message for wrong email / wrong password / disabled account
  if (!admin || !ok || admin.status !== "active") {
    return fail(res, 401, "Invalid email or password");
  }

  // password is correct -> email an OTP; the token is issued only after step 2
  const result = await issueOtp(admin, "signin");
  if (result === "failed") return fail(res, 500, MAIL_FAILED);

  res.json({
    success: true,
    statusCode: 200,
    message: `OTP sent to ${maskEmail(admin.email)}`,
    requiresOtp: true,
    maskedEmail: maskEmail(admin.email),
    expiresInSeconds: OTP_VALID_MINUTES * 60,
    resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
  });
};

export const verifySigninOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const parsed = verifySigninSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, zodMessage(parsed.error.issues));
  const { email, otp } = parsed.data;

  const admin: any = await Admin.findOne({ email }).select(otpSelect("signin"));
  // same message as an expired OTP so valid emails aren't revealed
  if (!admin || admin.status !== "active") return fail(res, 400, OTP_GONE);

  const problem = await checkOtp(admin, "signin", otp);
  if (problem) return fail(res, problem.status, problem.message);

  clearOtp(admin, "signin"); // use the OTP up
  await admin.save();

  sendSession(res, admin, "Login successful");
};

// Only does something while a sign-in OTP is pending (i.e. after a correct password),
// so it can't be used to spam emails to arbitrary addresses.
export const resendSigninOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const parsed = emailOnlySchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, zodMessage(parsed.error.issues));

  const admin: any = await Admin.findOne({ email: parsed.data.email }).select(
    otpSelect("signin"),
  );

  const generic = () =>
    res.json({
      success: true,
      statusCode: 200,
      message: "If a sign-in is pending, a new OTP has been sent.",
      resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });

  if (!admin || admin.status !== "active" || !admin.signinOtpHash) {
    return void generic();
  }

  const result = await issueOtp(admin, "signin");
  if (result === "failed") return fail(res, 500, MAIL_FAILED);
  generic();
};

// ---------------------------------------------------------------------------
// Forgot password
//   STEP 1  POST /admin-auth/forgot-password  { email }
//   STEP 2  POST /admin-auth/reset-password   { email, otp, newPassword }
// ---------------------------------------------------------------------------
export const forgotPassword = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const parsed = emailOnlySchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, zodMessage(parsed.error.issues));

  // same response whether or not the account exists (no email enumeration)
  const generic = () =>
    res.json({
      success: true,
      statusCode: 200,
      message: "If an account with this email exists, an OTP has been sent.",
      resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });

  const admin: any = await Admin.findOne({ email: parsed.data.email }).select(
    otpSelect("reset"),
  );
  if (!admin || admin.status !== "active") return void generic();

  const result = await issueOtp(admin, "reset");
  if (result === "failed") return fail(res, 500, MAIL_FAILED);
  generic();
};

export const resetPassword = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, zodMessage(parsed.error.issues));
  const { email, otp, newPassword } = parsed.data;

  const admin: any = await Admin.findOne({ email }).select(
    `+password ${otpSelect("reset")} ${otpSelect("signin")}`,
  );
  if (!admin || admin.status !== "active") return fail(res, 400, OTP_GONE);

  const problem = await checkOtp(admin, "reset", otp);
  if (problem) return fail(res, problem.status, problem.message);

  if (await bcrypt.compare(newPassword, admin.password)) {
    return fail(
      res,
      400,
      "New password must be different from the current one",
    );
  }

  admin.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  admin.credentialsChangedAt = new Date(); // logs out every existing session
  clearOtp(admin, "reset");
  clearOtp(admin, "signin");
  await admin.save();

  res.json({
    success: true,
    statusCode: 200,
    message: "Password reset successfully. Please sign in.",
  });
};

// GET /admin-auth/me  (requireAdmin attaches req.admin)
export const me = async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: toPublicAdmin(req.admin) });
};

// ---------------------------------------------------------------------------
// Change email / password from Settings (needs a signed-in admin)
//   STEP 1  POST /admin-auth/change-credentials/request-otp
//           { currentPassword, newEmail?, newPassword? }
//   STEP 2  PUT  /admin-auth/change-credentials  { otp }
// ---------------------------------------------------------------------------
const PENDING_SELECT = `+password ${otpSelect("pending")} +pendingNewEmail +pendingNewPasswordHash`;

const clearPending = (admin: any) => {
  clearOtp(admin, "pending");
  admin.pendingNewEmail = undefined;
  admin.pendingNewPasswordHash = undefined;
};

export const requestChangeOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const parsed = requestChangeSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, zodMessage(parsed.error.issues));
  const { currentPassword, newEmail, newPassword } = parsed.data;

  const admin: any = await Admin.findById(req.admin!._id).select(
    PENDING_SELECT,
  );
  if (!admin) return fail(res, 401, "Unauthorized");

  if (!(await bcrypt.compare(currentPassword, admin.password))) {
    return fail(res, 400, "Current password is incorrect");
  }

  const emailChanged = !!newEmail && newEmail !== admin.email;
  if (emailChanged) {
    const taken = await Admin.exists({
      email: newEmail,
      _id: { $ne: admin._id },
    });
    if (taken) return fail(res, 409, "That email is already in use");
  }

  if (newPassword && (await bcrypt.compare(newPassword, admin.password))) {
    return fail(
      res,
      400,
      "New password must be different from the current one",
    );
  }

  if (!emailChanged && !newPassword) return fail(res, 400, "Nothing to update");

  // store the pending change (password hashed now, never kept in plain text);
  // it is applied only after the OTP is verified in step 2
  admin.pendingNewEmail = emailChanged ? newEmail : undefined;
  admin.pendingNewPasswordHash = newPassword
    ? await bcrypt.hash(newPassword, BCRYPT_ROUNDS)
    : undefined;

  // OTP goes to the CURRENT email, so a stolen session can't redirect it
  const result = await issueOtp(admin, "pending");
  if (result === "failed") {
    clearPending(admin);
    await admin.save();
    return fail(res, 500, MAIL_FAILED);
  }
  if (result === "cooldown") {
    // nothing was saved, so the earlier OTP and its pending change stay as they were
    const wait = Math.ceil(
      (OTP_RESEND_COOLDOWN_SECONDS * 1000 -
        (Date.now() - admin.pendingOtpSentAt.getTime())) /
        1000,
    );
    return fail(res, 429, `Please wait ${wait}s before requesting another OTP`);
  }
  await admin.save();

  res.json({
    success: true,
    statusCode: 200,
    message: `OTP sent to ${maskEmail(admin.email)}`,
    expiresInSeconds: OTP_VALID_MINUTES * 60,
    resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
  });
};

export const changeCredentials = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const parsed = changeCredentialsSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, zodMessage(parsed.error.issues));

  const admin: any = await Admin.findById(req.admin!._id).select(
    PENDING_SELECT,
  );
  if (!admin) return fail(res, 401, "Unauthorized");

  const problem = await checkOtp(admin, "pending", parsed.data.otp);
  if (problem) {
    // checkOtp may have cleared the OTP; drop the stored change with it
    if (!admin.pendingOtpHash) {
      clearPending(admin);
      await admin.save();
    }
    return fail(res, problem.status, problem.message);
  }

  if (admin.pendingNewEmail && admin.pendingNewEmail !== admin.email) {
    const taken = await Admin.exists({
      email: admin.pendingNewEmail,
      _id: { $ne: admin._id },
    });
    if (taken) {
      clearPending(admin);
      await admin.save();
      return fail(res, 409, "That email is already in use");
    }
    admin.email = admin.pendingNewEmail;
  }
  if (admin.pendingNewPasswordHash) {
    admin.password = admin.pendingNewPasswordHash;
  }

  clearPending(admin);
  // invalidate every token issued before this change; the response carries a fresh one
  admin.credentialsChangedAt = new Date();
  try {
    await admin.save();
  } catch (err: any) {
    if (err?.code === 11000)
      return fail(res, 409, "That email is already in use");
    throw err;
  }

  sendSession(res, admin, "Credentials updated successfully");
};
