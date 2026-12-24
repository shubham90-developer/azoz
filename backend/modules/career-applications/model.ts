import { Schema, model } from "mongoose";
import type { ILocalizedString } from "../careers/interface";
import {
  APPLICATION_STATUSES,
  type ApplicationResume,
  type ICareerApplication,
} from "./interface";

const positionSchema = new Schema<ILocalizedString>(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, default: "", trim: true },
  },
  { _id: false },
);

// Resumes are private applicant data. Store the binary in MongoDB, not a
// publicly accessible media URL. Normal queries never select the file bytes.
const resumeSchema = new Schema<ApplicationResume>(
  {
    fileName: { type: String, required: true, maxlength: 180 },
    mimeType: {
      type: String,
      required: true,
      enum: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
    },
    size: { type: Number, required: true, min: 1, max: 5 * 1024 * 1024 },
    buffer: { type: Buffer, required: true, select: false },
  },
  { _id: false },
);

const applicationSchema = new Schema<ICareerApplication>(
  {
    careerId: { type: Schema.Types.ObjectId, ref: "Career", required: true },
    careerSlug: { type: String, required: true, trim: true },
    // Snapshot the real job title so old applications remain readable when
    // the job title is edited or the job listing is removed.
    position: { type: positionSchema, required: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    message: { type: String, trim: true, default: "", maxlength: 5000 },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "pending",
      required: true,
    },
    resume: { type: resumeSchema, required: true },
  },
  { timestamps: true },
);

applicationSchema.index({ careerId: 1, email: 1 }, { unique: true });
applicationSchema.index({ status: 1, createdAt: -1 });
applicationSchema.index({ careerId: 1, createdAt: -1 });
applicationSchema.index({ createdAt: -1 });

export const CareerApplication = model<ICareerApplication>(
  "CareerApplication",
  applicationSchema,
);
