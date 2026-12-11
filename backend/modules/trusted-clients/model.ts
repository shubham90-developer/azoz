import { Schema, model } from "mongoose";
import { ITrustedClients } from "./interface";

const localizedString = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const trustedClientsSchema = new Schema<ITrustedClients>(
  {
    trustedLabel: localizedString,
    count: localizedString,
    countLabel: localizedString,
    linkLabel: localizedString,
    linkHref: { type: String, required: true, trim: true },

    logos: { type: [mediaSchema], default: [] },
  },
  { timestamps: true },
);

export const TrustedClients = model<ITrustedClients>(
  "TrustedClients",
  trustedClientsSchema,
);
