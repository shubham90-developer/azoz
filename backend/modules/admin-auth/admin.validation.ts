import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Valid email is required");
const otp = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "OTP must be a 6-digit code");
const newPassword = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters"); // bcrypt limit

export const signinSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export const verifySigninSchema = z.object({ email, otp });

export const emailOnlySchema = z.object({ email });

export const resetPasswordSchema = z.object({ email, otp, newPassword });

export const requestChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newEmail: email.optional().or(z.literal("")),
    newPassword: newPassword.optional().or(z.literal("")),
  })
  .refine((d) => !!d.newEmail || !!d.newPassword, {
    message: "Provide a new email or a new password",
  });

export const changeCredentialsSchema = z.object({ otp });
