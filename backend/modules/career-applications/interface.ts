import type { Document, Types } from "mongoose";
import type { ILocalizedString } from "../careers/interface";

export const APPLICATION_STATUSES = [
  "pending",
  "reviewing",
  "shortlisted",
  "rejected",
  "hired",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export interface ApplicationResume {
  fileName: string;
  mimeType: string;
  size: number;
  buffer: Buffer;
}

export interface CareerApplicationData {
  careerId: Types.ObjectId;
  careerSlug: string;
  position: ILocalizedString;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: ApplicationStatus;
  resume: ApplicationResume;
}

export interface ICareerApplication extends Document, CareerApplicationData {
  createdAt: Date;
  updatedAt: Date;
}
