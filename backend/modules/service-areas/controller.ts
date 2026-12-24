import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { ServiceArea } from "./model";
import { updateServiceAreaSchema, createServiceAreaSchema } from "./validation";
import type { ServiceAreaData } from "./interface";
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
  console.error("[service-areas]", error);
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
const folder = "azoz/service-areas";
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
const DEFAULT_DATA: ServiceAreaData[] = [
  {
    "slug": "operable-wall-abu-dhabi",
    "order": 0,
    "isActive": true,
    "title": {
      "en": "Operable Wall Abu Dhabi",
      "ar": ""
    },
    "description": {
      "en": "Advanced operable wall systems in Abu Dhabi for hotels, offices, and commercial spaces.",
      "ar": ""
    },
    "image": {
      "url": "/img/services/s1.webp",
      "publicId": ""
    }
  },
  {
    "slug": "operable-wall-dubai",
    "order": 1,
    "isActive": true,
    "title": {
      "en": "Operable Wall Dubai",
      "ar": ""
    },
    "description": {
      "en": "Smart operable wall installations in Dubai for modern space management needs.",
      "ar": ""
    },
    "image": {
      "url": "/img/services/s2.webp",
      "publicId": ""
    }
  },
  {
    "slug": "operable-wall-sharjah",
    "order": 2,
    "isActive": true,
    "title": {
      "en": "Operable Wall Sharjah",
      "ar": ""
    },
    "description": {
      "en": "Flexible and acoustic operable wall solutions tailored for Sharjah businesses.",
      "ar": ""
    },
    "image": {
      "url": "/img/services/s3.webp",
      "publicId": ""
    }
  },
  {
    "slug": "operable-wall-ajman",
    "order": 3,
    "isActive": true,
    "title": {
      "en": "Operable Wall Ajman",
      "ar": ""
    },
    "description": {
      "en": "Premium operable wall solutions in Ajman, delivering flexible space management and acoustic performance.",
      "ar": ""
    },
    "image": {
      "url": "/img/services/s4.webp",
      "publicId": ""
    }
  },
  {
    "slug": "operable-wall-ras-al-khaimah",
    "order": 4,
    "isActive": true,
    "title": {
      "en": "Operable Wall Ras Al Khaimah",
      "ar": ""
    },
    "description": {
      "en": "Premium operable wall solutions in Ras Al Khaimah, offering flexible space management and acoustic privacy.",
      "ar": ""
    },
    "image": {
      "url": "/img/services/s5.webp",
      "publicId": ""
    }
  },
  {
    "slug": "operable-wall-fujairah",
    "order": 5,
    "isActive": true,
    "title": {
      "en": "Operable Wall Fujairah",
      "ar": ""
    },
    "description": {
      "en": "Premium operable wall solutions in Fujairah, delivering flexible space management and acoustic performance.",
      "ar": ""
    },
    "image": {
      "url": "/img/services/s6.webp",
      "publicId": ""
    }
  },
  {
    "slug": "operable-wall-al-ain",
    "order": 6,
    "isActive": true,
    "title": {
      "en": "Operable Wall Al Ain",
      "ar": ""
    },
    "description": {
      "en": "Premium operable wall solutions in Al Ain, providing flexible space management and acoustic privacy.",
      "ar": ""
    },
    "image": {
      "url": "/img/services/s7.webp",
      "publicId": ""
    }
  }
];
export const seedServiceArea = async (_req: Request, res: Response) => {
  try {
    await ServiceArea.init();
    let inserted = 0;
    for (const item of DEFAULT_DATA) {
      try {
        const now = new Date();
        const result = await ServiceArea.updateOne(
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

export const getServiceArea = async (_req: Request, res: Response) => {
  try { return ok(res, await ServiceArea.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getAdminServiceArea = async (_req: Request, res: Response) => {
  try { return ok(res, await ServiceArea.find().sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getServiceAreaById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const filter = isValidObjectId(id)
      ? { $or: [{ _id: id }, { slug: id }], isActive: true }
      : { slug: id, isActive: true };
    const data = await ServiceArea.findOne(filter).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const getAdminServiceAreaById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const data = await ServiceArea.findById(id).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const createServiceArea = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = createServiceAreaSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    const doc = new ServiceArea(fields);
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

export const updateServiceArea = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = updateServiceAreaSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    if (!Object.keys(fields).length && imageUrl === undefined && !req.file) return fail(res, 400, "No content supplied");
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await ServiceArea.findById(id);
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

export const deleteServiceArea = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await ServiceArea.findByIdAndDelete(id);
    if (!doc) return fail(res, 404, "Record not found");
    await cleanup(doc.image?.publicId);
    return ok(res, { _id: doc._id, deleted: true });
  } catch (error) { return errorResponse(res, error); }
};
