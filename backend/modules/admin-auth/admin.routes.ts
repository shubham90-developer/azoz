import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAdmin } from "../../middlewares/auth";
import {
  signin,
  me,
  requestChangeOtp,
  changeCredentials,
} from "./admin.controller";
import {
  verifySigninOtp,
  resendSigninOtp,
  forgotPassword,
  resetPassword,
} from "./admin.otp";

const router = Router();

// brute-force protection: 10 attempts / 15 min / IP
const signinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, try again later" },
});

// OTP email requests: 5 / 10 min / IP (prevents email spamming)
const otpRequestLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many OTP requests, try again later",
  },
});

// OTP verification: 10 / 15 min / IP
const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, try again later" },
});

// 2-step sign-in: step 1 checks the password and emails an OTP, step 2 verifies the OTP and returns the token
router.post("/signin", signinLimiter, signin);
router.post("/signin/verify-otp", otpVerifyLimiter, verifySigninOtp);
router.post("/signin/resend-otp", otpRequestLimiter, resendSigninOtp);

// forgot password (public): step 1 emails an OTP, step 2 verifies it and sets the new password
router.post("/forgot-password", otpRequestLimiter, forgotPassword);
router.post("/reset-password", otpVerifyLimiter, resetPassword);

router.get("/me", requireAdmin, me);
// step 1: verify current password, email an OTP
router.post(
  "/change-credentials/request-otp",
  requireAdmin,
  otpRequestLimiter,
  requestChangeOtp,
);
// step 2: verify OTP, apply the change
router.put(
  "/change-credentials",
  requireAdmin,
  otpVerifyLimiter,
  changeCredentials,
);

export const adminAuthRouter = router;
