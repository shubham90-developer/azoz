"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.changeCredentialsSchema = exports.requestChangeSchema = exports.resetPasswordSchema = exports.emailOnlySchema = exports.verifySigninSchema = exports.signinSchema = void 0;
const zod_1 = require("zod");
const email = zod_1.z.string().trim().toLowerCase().email("Valid email is required");
const otp = zod_1.z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must be a 6-digit code");
const newPassword = zod_1.z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters"); // bcrypt limit
exports.signinSchema = zod_1.z.object({
    email,
    password: zod_1.z.string().min(1, "Password is required"),
});
exports.verifySigninSchema = zod_1.z.object({ email, otp });
exports.emailOnlySchema = zod_1.z.object({ email });
exports.resetPasswordSchema = zod_1.z.object({ email, otp, newPassword });
exports.requestChangeSchema = zod_1.z
    .object({
    currentPassword: zod_1.z.string().min(1, "Current password is required"),
    newEmail: email.optional().or(zod_1.z.literal("")),
    newPassword: newPassword.optional().or(zod_1.z.literal("")),
})
    .refine((d) => !!d.newEmail || !!d.newPassword, {
    message: "Provide a new email or a new password",
});
exports.changeCredentialsSchema = zod_1.z.object({ otp });
