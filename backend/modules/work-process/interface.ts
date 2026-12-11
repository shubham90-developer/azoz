import { Document } from "mongoose";

export interface ILocalizedString {
  en: string;
  ar: string;
}

// Icons the website knows how to draw. The frontend maps each key to an icon component.
export const WORK_PROCESS_ICONS = [
  "compass",
  "lightbulb",
  "ruler",
  "clipboard-check",
  "tools",
  "truck",
  "check-circle",
  "people",
  "gear",
  "search",
  "layers",
  "pencil",
] as const;

export type WorkProcessIcon = (typeof WORK_PROCESS_ICONS)[number];

export interface IWorkProcessStep {
  icon: WorkProcessIcon;
  title: ILocalizedString; // "Strategy And Planning"
  text: ILocalizedString;
}

// Text of the "Work Process" section
export type WorkProcessData = {
  label: ILocalizedString; // small red heading: "Work Process"
  watermark: ILocalizedString; // large faded background word
  title: ILocalizedString; // "How We Bring Your Ideas to Life"
  description: ILocalizedString;
  stepLabel: ILocalizedString; // "Step" (shown as "STEP 01")
  steps: IWorkProcessStep[]; // numbered 01, 02... in this order
};

// One document for the whole site (singleton)
export interface IWorkProcess extends Document, WorkProcessData {
  createdAt: Date;
  updatedAt: Date;
}
