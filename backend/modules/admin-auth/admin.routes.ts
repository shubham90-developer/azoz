import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAdmin } from "../../middlewares/auth";
import {
  changeCredentials,
  forgotPassword,
  me,
  requestChangeOtp,
  resendSigninOtp,
  resetPassword,
  signin,
  verifySigninOtp,
} from "./admin.controller";

const router = Router();

// brute-force protection: 10 attempts / 15 min / IP on every public auth endpoint
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, try again later" },
});

// 2-step sign-in: step 1 checks the password and emails an OTP, step 2 verifies it and returns the token
router.post("/signin", authLimiter, signin);
router.post("/signin/verify-otp", authLimiter, verifySigninOtp);
router.post("/signin/resend-otp", authLimiter, resendSigninOtp);

// forgot password (public): step 1 emails an OTP, step 2 verifies it and sets the new password
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);

router.get("/me", requireAdmin, me);

// change email/password from Settings: step 1 checks current password + emails an OTP, step 2 verifies it and applies
router.post("/change-credentials/request-otp", requireAdmin, requestChangeOtp);
router.put("/change-credentials", requireAdmin, changeCredentials);

export const adminAuthRouter = router;
