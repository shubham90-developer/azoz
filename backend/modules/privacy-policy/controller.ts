import type { Request, Response } from "express";
import { PrivacyPolicy } from "./model";
import { updatePrivacyPolicySchema } from "./validation";
import type { PrivacyPolicyData } from "./interface";

const ok = (res: Response, data: unknown, status = 200) =>
  res.status(status).json({ status: "success", data });
const fail = (res: Response, status: number, message: string) =>
  res.status(status).json({ status: "error", message });
const errorResponse = (res: Response, error: unknown) => {
  const err = error as { code?: number; name?: string; message?: string };
  if (err.code === 11000) return fail(res, 409, "Content already exists; refresh and try again");
  if (err.name === "VersionError") return fail(res, 409, "Content changed. Refresh and try again.");
  if (err.name === "ValidationError" || err.name === "CastError")
    return fail(res, 400, err.message || "Invalid data");
  console.error("[privacy-policy]", error);
  return fail(res, 500, "Unable to complete request");
};
const zodMessage = (error: { issues: { path: PropertyKey[]; message: string }[] }) =>
  error.issues.map(i => `${i.path.map(String).join(".")}: ${i.message}`).join(", ");

// JSON body, or multipart { data: JSON.stringify(fields), image: File }.
// Individual multipart fields also work if nested values are JSON strings.
const parseBody = (req: Request): unknown => {
  if (!req.is("multipart/form-data")) return req.body ?? {};
  const body = req.body ?? {};
  if (typeof body.data === "string") return JSON.parse(body.data);
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (typeof value === "string" &&
        (/^[\[{]/.test(value.trim()) || ["order", "isActive", "latitude", "longitude", "vacancies", "rating"].includes(key))) {
      try { out[key] = JSON.parse(value); continue; } catch { /* validation reports the bad field */ }
    }
    out[key] = value;
  }
  return out;
};

const DEFAULT_DATA: PrivacyPolicyData = {
  "description": {
    "en": "What we collect, why we collect it, and the choices you have, in plain language.",
    "ar": ""
  },
  "lastUpdated": "2026-11-23",
  "sections": [
    {
      "id": "collect",
      "title": {
        "en": "Information we collect",
        "ar": ""
      },
      "text": {
        "en": "Account details (name, email), usage data (pages visited, device, browser) and anything you send to support.",
        "ar": ""
      }
    },
    {
      "id": "use",
      "title": {
        "en": "How we use it",
        "ar": ""
      },
      "text": {
        "en": "To run and improve the service, send account and security notices, prevent fraud and meet legal obligations.",
        "ar": ""
      }
    },
    {
      "id": "sharing",
      "title": {
        "en": "Who we share it with",
        "ar": ""
      },
      "text": {
        "en": "Only trusted providers (hosting, analytics, payments) who must protect it, or when the law requires. We never sell it.",
        "ar": ""
      }
    },
    {
      "id": "cookies",
      "title": {
        "en": "Cookies",
        "ar": ""
      },
      "text": {
        "en": "We use cookies to keep you signed in and understand usage. You can block or delete them in your browser settings.",
        "ar": ""
      }
    },
    {
      "id": "retention",
      "title": {
        "en": "How long we keep it",
        "ar": ""
      },
      "text": {
        "en": "While your account is active. After deletion, data is removed within 30 days unless the law requires otherwise.",
        "ar": ""
      }
    },
    {
      "id": "rights",
      "title": {
        "en": "Your rights",
        "ar": ""
      },
      "text": {
        "en": "You can access, correct, export or delete your data, and withdraw consent at any time.",
        "ar": ""
      }
    }
  ]
};
const getOrCreate = async () => {
  const existing = await PrivacyPolicy.findOne({ singleton: "privacy-policy" });
  if (existing) return existing;
  // Initialize once. Reading a page must not modify its updatedAt timestamp.
  await PrivacyPolicy.init();
  const now = new Date();
  try {
    return await PrivacyPolicy.findOneAndUpdate(
      { singleton: "privacy-policy" },
      { $setOnInsert: { ...DEFAULT_DATA, createdAt: now, updatedAt: now } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true, runValidators: true, timestamps: false },
    ).orFail();
  } catch (error: unknown) {
    if ((error as { code?: number }).code === 11000)
      return PrivacyPolicy.findOne({ singleton: "privacy-policy" }).orFail();
    throw error;
  }
};

export const getPrivacyPolicy = async (_req: Request, res: Response) => {
  try { return ok(res, await getOrCreate()); }
  catch (error) { return errorResponse(res, error); }
};

export const updatePrivacyPolicy = async (req: Request, res: Response) => {
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = updatePrivacyPolicySchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const fields = parsed.data;
    if (!Object.keys(fields).length) return fail(res, 400, "No content supplied");
    const doc = await getOrCreate();
    doc.set(fields);
    await doc.save();
    return ok(res, doc);
  } catch (error) {
    return errorResponse(res, error);
  }
};
