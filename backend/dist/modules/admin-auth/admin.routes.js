"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminAuthRouter = void 0;
const express_1 = require("express");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const auth_1 = require("../../middlewares/auth");
const admin_controller_1 = require("./admin.controller");
const router = (0, express_1.Router)();
// brute-force protection: 10 attempts / 15 min / IP on every public auth endpoint
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts, try again later" },
});
// 2-step sign-in: step 1 checks the password and emails an OTP, step 2 verifies it and returns the token
router.post("/signin", authLimiter, admin_controller_1.signin);
router.post("/signin/verify-otp", authLimiter, admin_controller_1.verifySigninOtp);
router.post("/signin/resend-otp", authLimiter, admin_controller_1.resendSigninOtp);
// forgot password (public): step 1 emails an OTP, step 2 verifies it and sets the new password
router.post("/forgot-password", authLimiter, admin_controller_1.forgotPassword);
router.post("/reset-password", authLimiter, admin_controller_1.resetPassword);
router.get("/me", auth_1.requireAdmin, admin_controller_1.me);
// change email/password from Settings: step 1 checks current password + emails an OTP, step 2 verifies it and applies
router.post("/change-credentials/request-otp", auth_1.requireAdmin, admin_controller_1.requestChangeOtp);
router.put("/change-credentials", auth_1.requireAdmin, admin_controller_1.changeCredentials);
exports.adminAuthRouter = router;
