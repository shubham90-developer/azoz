"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendOtpMail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
let transporter = null;
const getTransporter = () => {
    if (transporter)
        return transporter;
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        throw new Error("SMTP_HOST, SMTP_USER and SMTP_PASS must be set in .env");
    }
    const port = Number(SMTP_PORT ?? 587);
    transporter = nodemailer_1.default.createTransport({
        host: SMTP_HOST,
        port,
        secure: port === 465, // 465 = SSL, 587 = STARTTLS
        auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    return transporter;
};
const DEFAULT_PURPOSE = {
    heading: "Verify your admin account change",
    action: "confirm your email/password change",
};
const sendOtpMail = async (to, otp, validMinutes, purpose = DEFAULT_PURPOSE) => {
    await getTransporter().sendMail({
        from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
        to,
        subject: "Your verification code",
        text: `Your verification code is ${otp}. It is valid for ${validMinutes} minutes. If you did not request this, please ignore this email and change your password.`,
        html: `
      <div style="font-family:Arial,sans-serif;max-width:420px;margin:auto">
        <h3>${purpose.heading}</h3>
        <p>Use this code to ${purpose.action}:</p>
        <p style="font-size:30px;letter-spacing:8px;font-weight:bold">${otp}</p>
        <p>It is valid for ${validMinutes} minutes. If you did not request this, ignore this email and change your password.</p>
      </div>`,
    });
};
exports.sendOtpMail = sendOtpMail;
