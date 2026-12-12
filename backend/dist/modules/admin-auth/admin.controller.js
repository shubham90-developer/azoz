"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.changeCredentials = exports.requestChangeOtp = exports.me = exports.resetPassword = exports.forgotPassword = exports.resendSigninOtp = exports.verifySigninOtp = exports.signin = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const admin_model_1 = require("./admin.model");
const admin_validation_1 = require("./admin.validation");
const admin_otp_1 = require("./admin.otp");
const token_1 = require("../../utils/token");
const BCRYPT_ROUNDS = 12;
// compared against when the email doesn't exist, so response time doesn't reveal valid emails
const DUMMY_HASH = bcryptjs_1.default.hashSync("not-a-real-password", BCRYPT_ROUNDS);
const fail = (res, status, message) => {
    res.status(status).json({ success: false, message });
};
const zodMessage = (issues) => issues.map((i) => i.message).join("; ");
const OTP_GONE = "OTP expired or not requested. Please request a new OTP.";
const MAIL_FAILED = "Could not send OTP email. Please try again later.";
const sendSession = (res, admin, message) => {
    const token = (0, token_1.signAdminToken)({ sub: String(admin._id), role: admin.role });
    res.json({
        success: true,
        statusCode: 200,
        message,
        token,
        data: (0, admin_model_1.toPublicAdmin)(admin),
    });
};
// ---------------------------------------------------------------------------
// 2-step sign-in
//   STEP 1  POST /admin-auth/signin             { email, password }  -> emails OTP
//   STEP 2  POST /admin-auth/signin/verify-otp  { email, otp }       -> token
// ---------------------------------------------------------------------------
const signin = async (req, res) => {
    const parsed = admin_validation_1.signinSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, zodMessage(parsed.error.issues));
    const { email, password } = parsed.data;
    const admin = await admin_model_1.Admin.findOne({ email }).select(`+password ${(0, admin_otp_1.otpSelect)("signin")}`);
    const ok = await bcryptjs_1.default.compare(password, admin?.password ?? DUMMY_HASH);
    // one generic message for wrong email / wrong password / disabled account
    if (!admin || !ok || admin.status !== "active") {
        return fail(res, 401, "Invalid email or password");
    }
    // password is correct -> email an OTP; the token is issued only after step 2
    const result = await (0, admin_otp_1.issueOtp)(admin, "signin");
    if (result === "failed")
        return fail(res, 500, MAIL_FAILED);
    res.json({
        success: true,
        statusCode: 200,
        message: `OTP sent to ${(0, admin_otp_1.maskEmail)(admin.email)}`,
        requiresOtp: true,
        maskedEmail: (0, admin_otp_1.maskEmail)(admin.email),
        expiresInSeconds: admin_otp_1.OTP_VALID_MINUTES * 60,
        resendAfterSeconds: admin_otp_1.OTP_RESEND_COOLDOWN_SECONDS,
    });
};
exports.signin = signin;
const verifySigninOtp = async (req, res) => {
    const parsed = admin_validation_1.verifySigninSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, zodMessage(parsed.error.issues));
    const { email, otp } = parsed.data;
    const admin = await admin_model_1.Admin.findOne({ email }).select((0, admin_otp_1.otpSelect)("signin"));
    // same message as an expired OTP so valid emails aren't revealed
    if (!admin || admin.status !== "active")
        return fail(res, 400, OTP_GONE);
    const problem = await (0, admin_otp_1.checkOtp)(admin, "signin", otp);
    if (problem)
        return fail(res, problem.status, problem.message);
    (0, admin_otp_1.clearOtp)(admin, "signin"); // use the OTP up
    await admin.save();
    sendSession(res, admin, "Login successful");
};
exports.verifySigninOtp = verifySigninOtp;
// Only does something while a sign-in OTP is pending (i.e. after a correct password),
// so it can't be used to spam emails to arbitrary addresses.
const resendSigninOtp = async (req, res) => {
    const parsed = admin_validation_1.emailOnlySchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, zodMessage(parsed.error.issues));
    const admin = await admin_model_1.Admin.findOne({ email: parsed.data.email }).select((0, admin_otp_1.otpSelect)("signin"));
    const generic = () => res.json({
        success: true,
        statusCode: 200,
        message: "If a sign-in is pending, a new OTP has been sent.",
        resendAfterSeconds: admin_otp_1.OTP_RESEND_COOLDOWN_SECONDS,
    });
    if (!admin || admin.status !== "active" || !admin.signinOtpHash) {
        return void generic();
    }
    const result = await (0, admin_otp_1.issueOtp)(admin, "signin");
    if (result === "failed")
        return fail(res, 500, MAIL_FAILED);
    generic();
};
exports.resendSigninOtp = resendSigninOtp;
// ---------------------------------------------------------------------------
// Forgot password
//   STEP 1  POST /admin-auth/forgot-password  { email }
//   STEP 2  POST /admin-auth/reset-password   { email, otp, newPassword }
// ---------------------------------------------------------------------------
const forgotPassword = async (req, res) => {
    const parsed = admin_validation_1.emailOnlySchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, zodMessage(parsed.error.issues));
    // same response whether or not the account exists (no email enumeration)
    const generic = () => res.json({
        success: true,
        statusCode: 200,
        message: "If an account with this email exists, an OTP has been sent.",
        resendAfterSeconds: admin_otp_1.OTP_RESEND_COOLDOWN_SECONDS,
    });
    const admin = await admin_model_1.Admin.findOne({ email: parsed.data.email }).select((0, admin_otp_1.otpSelect)("reset"));
    if (!admin || admin.status !== "active")
        return void generic();
    const result = await (0, admin_otp_1.issueOtp)(admin, "reset");
    if (result === "failed")
        return fail(res, 500, MAIL_FAILED);
    generic();
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (req, res) => {
    const parsed = admin_validation_1.resetPasswordSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, zodMessage(parsed.error.issues));
    const { email, otp, newPassword } = parsed.data;
    const admin = await admin_model_1.Admin.findOne({ email }).select(`+password ${(0, admin_otp_1.otpSelect)("reset")} ${(0, admin_otp_1.otpSelect)("signin")}`);
    if (!admin || admin.status !== "active")
        return fail(res, 400, OTP_GONE);
    const problem = await (0, admin_otp_1.checkOtp)(admin, "reset", otp);
    if (problem)
        return fail(res, problem.status, problem.message);
    if (await bcryptjs_1.default.compare(newPassword, admin.password)) {
        return fail(res, 400, "New password must be different from the current one");
    }
    admin.password = await bcryptjs_1.default.hash(newPassword, BCRYPT_ROUNDS);
    admin.credentialsChangedAt = new Date(); // logs out every existing session
    (0, admin_otp_1.clearOtp)(admin, "reset");
    (0, admin_otp_1.clearOtp)(admin, "signin");
    await admin.save();
    res.json({
        success: true,
        statusCode: 200,
        message: "Password reset successfully. Please sign in.",
    });
};
exports.resetPassword = resetPassword;
// GET /admin-auth/me  (requireAdmin attaches req.admin)
const me = async (req, res) => {
    res.json({ success: true, data: (0, admin_model_1.toPublicAdmin)(req.admin) });
};
exports.me = me;
// ---------------------------------------------------------------------------
// Change email / password from Settings (needs a signed-in admin)
//   STEP 1  POST /admin-auth/change-credentials/request-otp
//           { currentPassword, newEmail?, newPassword? }
//   STEP 2  PUT  /admin-auth/change-credentials  { otp }
// ---------------------------------------------------------------------------
const PENDING_SELECT = `+password ${(0, admin_otp_1.otpSelect)("pending")} +pendingNewEmail +pendingNewPasswordHash`;
const clearPending = (admin) => {
    (0, admin_otp_1.clearOtp)(admin, "pending");
    admin.pendingNewEmail = undefined;
    admin.pendingNewPasswordHash = undefined;
};
const requestChangeOtp = async (req, res) => {
    const parsed = admin_validation_1.requestChangeSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, zodMessage(parsed.error.issues));
    const { currentPassword, newEmail, newPassword } = parsed.data;
    const admin = await admin_model_1.Admin.findById(req.admin._id).select(PENDING_SELECT);
    if (!admin)
        return fail(res, 401, "Unauthorized");
    if (!(await bcryptjs_1.default.compare(currentPassword, admin.password))) {
        return fail(res, 400, "Current password is incorrect");
    }
    const emailChanged = !!newEmail && newEmail !== admin.email;
    if (emailChanged) {
        const taken = await admin_model_1.Admin.exists({
            email: newEmail,
            _id: { $ne: admin._id },
        });
        if (taken)
            return fail(res, 409, "That email is already in use");
    }
    if (newPassword && (await bcryptjs_1.default.compare(newPassword, admin.password))) {
        return fail(res, 400, "New password must be different from the current one");
    }
    if (!emailChanged && !newPassword)
        return fail(res, 400, "Nothing to update");
    // store the pending change (password hashed now, never kept in plain text);
    // it is applied only after the OTP is verified in step 2
    admin.pendingNewEmail = emailChanged ? newEmail : undefined;
    admin.pendingNewPasswordHash = newPassword
        ? await bcryptjs_1.default.hash(newPassword, BCRYPT_ROUNDS)
        : undefined;
    // OTP goes to the CURRENT email, so a stolen session can't redirect it
    const result = await (0, admin_otp_1.issueOtp)(admin, "pending");
    if (result === "failed") {
        clearPending(admin);
        await admin.save();
        return fail(res, 500, MAIL_FAILED);
    }
    if (result === "cooldown") {
        // nothing was saved, so the earlier OTP and its pending change stay as they were
        const wait = Math.ceil((admin_otp_1.OTP_RESEND_COOLDOWN_SECONDS * 1000 -
            (Date.now() - admin.pendingOtpSentAt.getTime())) /
            1000);
        return fail(res, 429, `Please wait ${wait}s before requesting another OTP`);
    }
    await admin.save();
    res.json({
        success: true,
        statusCode: 200,
        message: `OTP sent to ${(0, admin_otp_1.maskEmail)(admin.email)}`,
        expiresInSeconds: admin_otp_1.OTP_VALID_MINUTES * 60,
        resendAfterSeconds: admin_otp_1.OTP_RESEND_COOLDOWN_SECONDS,
    });
};
exports.requestChangeOtp = requestChangeOtp;
const changeCredentials = async (req, res) => {
    const parsed = admin_validation_1.changeCredentialsSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, zodMessage(parsed.error.issues));
    const admin = await admin_model_1.Admin.findById(req.admin._id).select(PENDING_SELECT);
    if (!admin)
        return fail(res, 401, "Unauthorized");
    const problem = await (0, admin_otp_1.checkOtp)(admin, "pending", parsed.data.otp);
    if (problem) {
        // checkOtp may have cleared the OTP; drop the stored change with it
        if (!admin.pendingOtpHash) {
            clearPending(admin);
            await admin.save();
        }
        return fail(res, problem.status, problem.message);
    }
    if (admin.pendingNewEmail && admin.pendingNewEmail !== admin.email) {
        const taken = await admin_model_1.Admin.exists({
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
    }
    catch (err) {
        if (err?.code === 11000)
            return fail(res, 409, "That email is already in use");
        throw err;
    }
    sendSession(res, admin, "Credentials updated successfully");
};
exports.changeCredentials = changeCredentials;
