import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

const getTransporter = (): Transporter => {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP_HOST, SMTP_USER and SMTP_PASS must be set in .env");
  }

  const port = Number(SMTP_PORT ?? 587);
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // 465 = SSL, 587 = STARTTLS
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
};

// What the OTP is for. The default keeps the original change-credentials wording.
export type OtpPurpose = { heading: string; action: string };

const DEFAULT_PURPOSE: OtpPurpose = {
  heading: "Verify your admin account change",
  action: "confirm your email/password change",
};

export const sendOtpMail = async (
  to: string,
  otp: string,
  validMinutes: number,
  purpose: OtpPurpose = DEFAULT_PURPOSE,
) => {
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
