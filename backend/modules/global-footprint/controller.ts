import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { GlobalFootprint } from "./model";
import { updateGlobalFootprintSchema, createGlobalFootprintSchema } from "./validation";
import type { GlobalFootprintData } from "./interface";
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
  console.error("[global-footprint]", error);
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
const folder = "azoz/global-footprint";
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
const DEFAULT_DATA: GlobalFootprintData[] = [
  {
    "slug": "uae-abu-dhabi",
    "order": 0,
    "isActive": true,
    "country": {
      "en": "UAE",
      "ar": "الإمارات"
    },
    "city": {
      "en": "Al Khalidiyah, Abu Dhabi, UAE",
      "ar": "الخالدية، أبوظبي، الإمارات"
    },
    "officeType": {
      "en": "Headquarters",
      "ar": "المقر الرئيسي"
    },
    "officeName": {
      "en": "AlTharwaneya Interior Solutions - Azoz Operable Wall UAE",
      "ar": "الثروانية للحلول الداخلية – عزوز للجدران المتحركة في الإمارات"
    },
    "address": {
      "en": "M-02 - Building #19 - opp. Khalifa Bin Shakhbout Street, Seashell Building - Al Khalidiyah - W9 - Abu Dhabi",
      "ar": "مكتب M-02 - مبنى 19 - مقابل شارع خليفة بن شخبوط، مبنى سي شل - الخالدية - أبوظبي"
    },
    "description": {
      "en": "Our headquarters in Abu Dhabi, delivering operable walls, acoustic solutions and space management services across the UAE.",
      "ar": "مقرنا الرئيسي في أبوظبي، نقدم الجدران المتحركة والحلول الصوتية وخدمات إدارة المساحات في أنحاء الإمارات."
    },
    "latitude": 24.4686,
    "longitude": 54.3517,
    "image": {
      "url": "/img/home-banner/5.png",
      "publicId": ""
    }
  }
];
export const seedGlobalFootprint = async (_req: Request, res: Response) => {
  try {
    await GlobalFootprint.init();
    let inserted = 0;
    for (const item of DEFAULT_DATA) {
      try {
        const now = new Date();
        const result = await GlobalFootprint.updateOne(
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

export const getGlobalFootprint = async (_req: Request, res: Response) => {
  try { return ok(res, await GlobalFootprint.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getAdminGlobalFootprint = async (_req: Request, res: Response) => {
  try { return ok(res, await GlobalFootprint.find().sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getGlobalFootprintById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const filter = isValidObjectId(id)
      ? { $or: [{ _id: id }, { slug: id }], isActive: true }
      : { slug: id, isActive: true };
    const data = await GlobalFootprint.findOne(filter).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const getAdminGlobalFootprintById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const data = await GlobalFootprint.findById(id).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const createGlobalFootprint = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = createGlobalFootprintSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    const doc = new GlobalFootprint(fields);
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

export const updateGlobalFootprint = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = updateGlobalFootprintSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    if (!Object.keys(fields).length && imageUrl === undefined && !req.file) return fail(res, 400, "No content supplied");
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await GlobalFootprint.findById(id);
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

export const deleteGlobalFootprint = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await GlobalFootprint.findByIdAndDelete(id);
    if (!doc) return fail(res, 404, "Record not found");
    await cleanup(doc.image?.publicId);
    return ok(res, { _id: doc._id, deleted: true });
  } catch (error) { return errorResponse(res, error); }
};
