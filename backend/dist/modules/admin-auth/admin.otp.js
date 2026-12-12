"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkOtp = exports.issueOtp = exports.maskEmail = exports.clearOtp = exports.otpSelect = exports.OTP_MAX_ATTEMPTS = exports.OTP_RESEND_COOLDOWN_SECONDS = exports.OTP_VALID_MINUTES = void 0;
const crypto_1 = __importDefault(require("crypto"));
const mailer_1 = require("../../utils/mailer");
exports.OTP_VALID_MINUTES = 5;
exports.OTP_RESEND_COOLDOWN_SECONDS = 30;
exports.OTP_MAX_ATTEMPTS = 5;
const PURPOSES = {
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
const fields = (kind) => ({
    hash: `${kind}OtpHash`,
    expiresAt: `${kind}OtpExpiresAt`,
    sentAt: `${kind}OtpSentAt`,
    attempts: `${kind}OtpAttempts`,
});
// fields to load when working with an OTP of this kind
const otpSelect = (kind) => {
    const f = fields(kind);
    return `+${f.hash} +${f.expiresAt} +${f.sentAt} +${f.attempts}`;
};
exports.otpSelect = otpSelect;
// HMAC keyed with JWT_SECRET, bound to admin id + purpose,
// so a code issued for one flow can't be used in another
const hashOtp = (adminId, kind, otp) => crypto_1.default
    .createHmac("sha256", process.env.JWT_SECRET ?? "")
    .update(`${adminId}:${kind}:${otp}`)
    .digest("hex");
const safeEqualHex = (a, b) => {
    const ba = Buffer.from(a, "hex");
    const bb = Buffer.from(b, "hex");
    return ba.length === bb.length && crypto_1.default.timingSafeEqual(ba, bb);
};
const clearOtp = (admin, kind) => {
    const f = fields(kind);
    admin[f.hash] = undefined;
    admin[f.expiresAt] = undefined;
    admin[f.sentAt] = undefined;
    admin[f.attempts] = 0;
};
exports.clearOtp = clearOtp;
const maskEmail = (email) => {
    const [user, domain] = email.split("@");
    if (!user || !domain)
        return email;
    return `${user.slice(0, 2)}${"*".repeat(Math.max(user.length - 2, 1))}@${domain}`;
};
exports.maskEmail = maskEmail;
/**
 * Creates an OTP, stores its hash on the admin and emails it to `to`
 * (defaults to the admin's current email).
 * Returns "cooldown" if one was sent less than OTP_RESEND_COOLDOWN_SECONDS ago
 * (that earlier OTP is still valid, so nothing new is sent).
 * The admin must be loaded with otpSelect(kind).
 */
const issueOtp = async (admin, kind, to = admin.email) => {
    const f = fields(kind);
    const sentAt = admin[f.sentAt];
    if (sentAt &&
        Date.now() - sentAt.getTime() < exports.OTP_RESEND_COOLDOWN_SECONDS * 1000) {
        return "cooldown";
    }
    const otp = String(crypto_1.default.randomInt(100000, 1000000));
    admin[f.hash] = hashOtp(String(admin._id), kind, otp);
    admin[f.expiresAt] = new Date(Date.now() + exports.OTP_VALID_MINUTES * 60_000);
    admin[f.sentAt] = new Date();
    admin[f.attempts] = 0;
    await admin.save();
    try {
        await (0, mailer_1.sendOtpMail)(to, otp, exports.OTP_VALID_MINUTES, PURPOSES[kind]);
    }
    catch (err) {
        console.error("OTP email failed:", err.message);
        (0, exports.clearOtp)(admin, kind);
        await admin.save();
        return "failed";
    }
    return "sent";
};
exports.issueOtp = issueOtp;
/**
 * Checks a submitted OTP against the stored one.
 * Returns { status, message } to send as the error, or null when the OTP is valid
 * (the caller then applies its action and calls clearOtp).
 */
const checkOtp = async (admin, kind, otp) => {
    const f = fields(kind);
    const hash = admin[f.hash];
    const expiresAt = admin[f.expiresAt];
    if (!hash || !expiresAt || expiresAt.getTime() < Date.now()) {
        if (hash) {
            (0, exports.clearOtp)(admin, kind);
            await admin.save();
        }
        return {
            status: 400,
            message: "OTP expired or not requested. Please request a new OTP.",
        };
    }
    if ((admin[f.attempts] ?? 0) >= exports.OTP_MAX_ATTEMPTS) {
        (0, exports.clearOtp)(admin, kind);
        await admin.save();
        return {
            status: 429,
            message: "Too many wrong attempts. Please request a new OTP.",
        };
    }
    if (!safeEqualHex(hash, hashOtp(String(admin._id), kind, otp))) {
        admin[f.attempts] = (admin[f.attempts] ?? 0) + 1;
        const left = exports.OTP_MAX_ATTEMPTS - admin[f.attempts];
        if (left <= 0)
            (0, exports.clearOtp)(admin, kind);
        await admin.save();
        return {
            status: 400,
            message: left > 0
                ? `Invalid OTP. ${left} attempt${left === 1 ? "" : "s"} left.`
                : "Too many wrong attempts. Please request a new OTP.",
        };
    }
    return null;
};
exports.checkOtp = checkOtp;
