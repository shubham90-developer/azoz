import { z } from "zod";

export const signinSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

// Step 1: request an OTP (same payload the old change-credentials endpoint took)
export const changeCredentialsSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newEmail: z.string().trim().toLowerCase().email().optional(),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(72, "New password must be at most 72 characters") // bcrypt limit
      .optional(),
  })
  .refine((v) => v.newEmail || v.newPassword, {
    message: "Provide a new email or a new password",
  });

// Step 2: verify the OTP and apply the pending change
export const verifyOtpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must be a 6-digit code"),
});

// ---- 2-step sign-in + forgot password ----
const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email("Valid email is required");
const otpField = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "OTP must be a 6-digit code");

// Sign-in step 2: verify the OTP emailed after a correct password
export const verifySigninOtpSchema = z.object({
  email: emailField,
  otp: otpField,
});

export const resendSigninOtpSchema = z.object({ email: emailField });

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z.object({
  email: emailField,
  otp: otpField,
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(72, "New password must be at most 72 characters"), // bcrypt limit
});
