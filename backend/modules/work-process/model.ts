import { Schema, model } from "mongoose";
import { IWorkProcess, WORK_PROCESS_ICONS } from "./interface";

const localizedString = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const stepSchema = new Schema(
  {
    icon: { type: String, enum: WORK_PROCESS_ICONS, required: true },
    title: localizedString,
    text: localizedString,
  },
  { _id: false },
);

const workProcessSchema = new Schema<IWorkProcess>(
  {
    label: localizedString,
    watermark: localizedString,
    title: localizedString,
    description: localizedString,
    stepLabel: localizedString,
    steps: { type: [stepSchema], default: [] },
  },
  { timestamps: true },
);

export const WorkProcess = model<IWorkProcess>(
  "WorkProcess",
  workProcessSchema,
);
