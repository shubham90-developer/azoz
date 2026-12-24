import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { Industry } from "./model";
import { updateIndustrySchema, createIndustrySchema } from "./validation";
import type { IndustryData } from "./interface";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";

const ok = (res: Response, data: unknown, status = 200) =>
  res.status(status).json({ status: "success", data });
const fail = (res: Response, status: number, message: string) =>
  res.status(status).json({ status: "error", message });
const errorResponse = (res: Response, error: unknown) => {
  const err = error as { code?: number; name?: string; message?: string };
  if (err.code === 11000) return fail(res, 409, "A record with this slug already exists");
  if (err.name === "VersionError") return fail(res, 409, "Content changed. Refresh and try again.");
  if (err.name === "ValidationError" || err.name === "CastError")
    return fail(res, 400, err.message || "Invalid data");
  console.error("[industries]", error);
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
const folder = "azoz/industries";
const fileError = (req: Request): string | null => {
  if (!req.file) return null;
  if (!req.file.mimetype.startsWith("image/")) return "Only images are allowed";
  if (req.file.size > 10 * 1024 * 1024) return "Image must be 10 MB or smaller";
  return null;
};
const cleanup = async (publicId?: string) => {
  // Only delete Cloudinary media uploaded by this module.
  if (publicId?.startsWith(folder + "/")) {
    try { await deleteFromCloudinary(publicId, "image"); }
    catch (error) { console.error("Cloudinary cleanup failed", error); }
  }
};

// Existing frontend content. Missing assets and sample vacancies remain inactive.
// Explicit admin action; inserts missing slugs only, never overwrites edits.
const DEFAULT_DATA: IndustryData[] = [
  {
    "slug": "corporate-offices",
    "order": 0,
    "isActive": false,
    "title": {
      "en": "Corporate Offices",
      "ar": ""
    },
    "summary": {
      "en": "Workspaces that run smoothly",
      "ar": ""
    },
    "description": {
      "en": "A clean, secure and well-run office keeps teams productive and clients impressed. We look after the whole workplace so you can focus on business.",
      "ar": ""
    },
    "needs": [
      {
        "en": "Spotless workstations, meeting rooms and reception",
        "ar": ""
      },
      {
        "en": "Smooth day-to-day maintenance and helpdesk",
        "ar": ""
      },
      {
        "en": "Visitor and access control at the front desk",
        "ar": ""
      },
      {
        "en": "Pleasant, green common areas",
        "ar": ""
      }
    ],
    "serviceIds": [],
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "healthcare",
    "order": 1,
    "isActive": false,
    "title": {
      "en": "Healthcare",
      "ar": ""
    },
    "summary": {
      "en": "Hospitals & clinics",
      "ar": ""
    },
    "description": {
      "en": "",
      "ar": ""
    },
    "needs": [],
    "serviceIds": [],
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "education",
    "order": 2,
    "isActive": false,
    "title": {
      "en": "Education",
      "ar": ""
    },
    "summary": {
      "en": "Schools & campuses",
      "ar": ""
    },
    "description": {
      "en": "",
      "ar": ""
    },
    "needs": [],
    "serviceIds": [],
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "manufacturing",
    "order": 3,
    "isActive": false,
    "title": {
      "en": "Manufacturing",
      "ar": ""
    },
    "summary": {
      "en": "Plants & warehouses",
      "ar": ""
    },
    "description": {
      "en": "",
      "ar": ""
    },
    "needs": [],
    "serviceIds": [],
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "retail-malls",
    "order": 4,
    "isActive": false,
    "title": {
      "en": "Retail & Malls",
      "ar": ""
    },
    "summary": {
      "en": "High-footfall spaces",
      "ar": ""
    },
    "description": {
      "en": "",
      "ar": ""
    },
    "needs": [],
    "serviceIds": [],
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "hospitality",
    "order": 5,
    "isActive": false,
    "title": {
      "en": "Hospitality",
      "ar": ""
    },
    "summary": {
      "en": "Hotels & resorts",
      "ar": ""
    },
    "description": {
      "en": "",
      "ar": ""
    },
    "needs": [],
    "serviceIds": [],
    "image": {
      "url": "",
      "publicId": ""
    }
  }
];
export const seedIndustry = async (_req: Request, res: Response) => {
  try {
    await Industry.init();
    let inserted = 0;
    for (const item of DEFAULT_DATA) {
      try {
        const now = new Date();
        const result = await Industry.updateOne(
          { slug: item.slug }, { $setOnInsert: { ...item, createdAt: now, updatedAt: now } },
          { upsert: true, runValidators: true, timestamps: false },
        );
        inserted += result.upsertedCount;
      } catch (error: unknown) {
        if ((error as { code?: number }).code !== 11000) throw error;
      }
    }
    return ok(res, { inserted, totalDefaults: DEFAULT_DATA.length });
  } catch (error) { return errorResponse(res, error); }
};

export const getIndustry = async (_req: Request, res: Response) => {
  try { return ok(res, await Industry.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getAdminIndustry = async (_req: Request, res: Response) => {
  try { return ok(res, await Industry.find().sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getIndustryById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const filter = isValidObjectId(id)
      ? { $or: [{ _id: id }, { slug: id }], isActive: true }
      : { slug: id, isActive: true };
    const data = await Industry.findOne(filter).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const getAdminIndustryById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const data = await Industry.findById(id).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const createIndustry = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = createIndustrySchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    const doc = new Industry(fields);
    if (req.file) {
      const result = await uploadBuffer(req.file.buffer, folder, "image");
      uploadedId = result.publicId;
      doc.set("image", result);
    } else if (imageUrl !== undefined) {
      // An unchanged URL must retain the Cloudinary ID.
      if (imageUrl !== doc.image?.url) doc.set("image", { url: imageUrl, publicId: "" });
    }
    await doc.save();
    uploadedId = undefined; // database now owns the upload
    return ok(res, doc, 201);
  } catch (error) {
    await cleanup(uploadedId);
    return errorResponse(res, error);
  }
};

export const updateIndustry = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = updateIndustrySchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    if (!Object.keys(fields).length && imageUrl === undefined && !req.file) return fail(res, 400, "No content supplied");
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await Industry.findById(id);
    if (!doc) return fail(res, 404, "Record not found");
    const oldId = doc.image?.publicId;
    doc.set(fields);
    if (req.file) {
      const result = await uploadBuffer(req.file.buffer, folder, "image");
      uploadedId = result.publicId;
      doc.set("image", result);
    } else if (imageUrl !== undefined) {
      // An unchanged URL must retain the Cloudinary ID.
      if (imageUrl !== doc.image?.url) doc.set("image", { url: imageUrl, publicId: "" });
    }
    await doc.save();
    uploadedId = undefined; // database now owns the upload
    if (oldId && oldId !== doc.image?.publicId) await cleanup(oldId);
    return ok(res, doc);
  } catch (error) {
    await cleanup(uploadedId);
    return errorResponse(res, error);
  }
};

export const deleteIndustry = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await Industry.findByIdAndDelete(id);
    if (!doc) return fail(res, 404, "Record not found");
    await cleanup(doc.image?.publicId);
    return ok(res, { _id: doc._id, deleted: true });
  } catch (error) { return errorResponse(res, error); }
};
