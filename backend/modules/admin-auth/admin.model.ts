import { Schema, model, type InferSchemaType } from "mongoose";

const adminSchema = new Schema(
  {
    name: { type: String, trim: true, default: "Admin" },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // select:false -> never returned unless explicitly requested with .select("+password")
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin"], default: "admin" },
    status: { type: String, enum: ["active", "disabled"], default: "active" },
    // tokens issued before this moment are rejected (set on password/email change)
    credentialsChangedAt: { type: Date },

    // ---- 2-step verification (email OTP) for change-credentials ----
    // All hidden by default (select:false); cleared after success / expiry.
    pendingOtpHash: { type: String, select: false },
    pendingOtpExpiresAt: { type: Date, select: false },
    pendingOtpSentAt: { type: Date, select: false },
    pendingOtpAttempts: { type: Number, default: 0, select: false },
    pendingNewEmail: { type: String, select: false },
    pendingNewPasswordHash: { type: String, select: false },

    // ---- 2-step sign-in (email OTP) ----
    signinOtpHash: { type: String, select: false },
    signinOtpExpiresAt: { type: Date, select: false },
    signinOtpSentAt: { type: Date, select: false },
    signinOtpAttempts: { type: Number, default: 0, select: false },

    // ---- forgot password (email OTP) ----
    resetOtpHash: { type: String, select: false },
    resetOtpExpiresAt: { type: Date, select: false },
    resetOtpSentAt: { type: Date, select: false },
    resetOtpAttempts: { type: Number, default: 0, select: false },
  },
  { timestamps: true },
);

export type AdminDoc = InferSchemaType<typeof adminSchema>;
export const Admin = model("Admin", adminSchema);

export const toPublicAdmin = (a: {
  _id: unknown;
  name?: string | null;
  email: string;
  role?: string | null;
  status?: string | null;
}) => ({
  _id: String(a._id),
  name: a.name ?? "Admin",
  email: a.email,
  role: a.role ?? "admin",
  status: a.status ?? "active",
});
