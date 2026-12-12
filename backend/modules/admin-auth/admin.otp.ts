import crypto from "crypto";
import { sendOtpMail, type OtpPurpose } from "../../utils/mailer";

export const OTP_VALID_MINUTES = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 30;
export const OTP_MAX_ATTEMPTS = 5;

// signin  = 2-step sign-in
// reset   = forgot password
// pending = change email/password from Settings
// Each kind has its own fields on the Admin, so the flows never overwrite each other.
export type OtpKind = "signin" | "reset" | "pending";

const PURPOSES: Record<OtpKind, OtpPurpose> = {
  signin: {
    heading: "Admin sign-in verification",
    action: "sign in to your admin account",
  },
  reset: {
    heading: "Reset your admin password",
    action: "reset your admin password",
  },
  pending: {
    heading: "Verify your admin account change",
    action: "confirm your email/password change",
  },
};

const fields = (kind: OtpKind) => ({
  hash: `${kind}OtpHash`,
  expiresAt: `${kind}OtpExpiresAt`,
  sentAt: `${kind}OtpSentAt`,
  attempts: `${kind}OtpAttempts`,
});

// fields to load when working with an OTP of this kind
export const otpSelect = (kind: OtpKind) => {
  const f = fields(kind);
  return `+${f.hash} +${f.expiresAt} +${f.sentAt} +${f.attempts}`;
};

// HMAC keyed with JWT_SECRET, bound to admin id + purpose,
// so a code issued for one flow can't be used in another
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

export const clearOtp = (admin: any, kind: OtpKind) => {
  const f = fields(kind);
  admin[f.hash] = undefined;
  admin[f.expiresAt] = undefined;
  admin[f.sentAt] = undefined;
  admin[f.attempts] = 0;
};

export const maskEmail = (email: string) => {
  const [user, domain] = email.split("@");
  if (!user || !domain) return email;
  return `${user.slice(0, 2)}${"*".repeat(Math.max(user.length - 2, 1))}@${domain}`;
};

/**
 * Creates an OTP, stores its hash on the admin and emails it to `to`
 * (defaults to the admin's current email).
 * Returns "cooldown" if one was sent less than OTP_RESEND_COOLDOWN_SECONDS ago
 * (that earlier OTP is still valid, so nothing new is sent).
 * The admin must be loaded with otpSelect(kind).
 */
export const issueOtp = async (
  admin: any,
  kind: OtpKind,
  to: string = admin.email,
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
    await sendOtpMail(to, otp, OTP_VALID_MINUTES, PURPOSES[kind]);
  } catch (err) {
    console.error("OTP email failed:", (err as Error).message);
    clearOtp(admin, kind);
    await admin.save();
    return "failed";
  }
  return "sent";
};

/**
 * Checks a submitted OTP against the stored one.
 * Returns { status, message } to send as the error, or null when the OTP is valid
 * (the caller then applies its action and calls clearOtp).
 */
export const checkOtp = async (
  admin: any,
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
