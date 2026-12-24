import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { GalleryItem } from "./model";
import { updateGalleryItemSchema, createGalleryItemSchema } from "./validation";
import type { GalleryItemData } from "./interface";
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
  console.error("[gallery]", error);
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
const folder = "azoz/gallery";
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
const DEFAULT_DATA: GalleryItemData[] = [
  {
    "slug": "solid-operable-partition",
    "order": 0,
    "isActive": false,
    "title": {
      "en": "Solid operable partition",
      "ar": ""
    },
    "category": {
      "en": "Offices",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "acoustic-sliding-wall",
    "order": 1,
    "isActive": false,
    "title": {
      "en": "Acoustic sliding wall",
      "ar": ""
    },
    "category": {
      "en": "Hotels",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "conference-room-divider",
    "order": 2,
    "isActive": false,
    "title": {
      "en": "Conference room divider",
      "ar": ""
    },
    "category": {
      "en": "Offices",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "banquet-hall-partition",
    "order": 3,
    "isActive": false,
    "title": {
      "en": "Banquet hall partition",
      "ar": ""
    },
    "category": {
      "en": "Halls",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "glass-operable-wall",
    "order": 4,
    "isActive": false,
    "title": {
      "en": "Glass operable wall",
      "ar": ""
    },
    "category": {
      "en": "Offices",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "ballroom-walls",
    "order": 5,
    "isActive": false,
    "title": {
      "en": "Ballroom walls",
      "ar": ""
    },
    "category": {
      "en": "Hotels",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "classroom-divider",
    "order": 6,
    "isActive": false,
    "title": {
      "en": "Classroom divider",
      "ar": ""
    },
    "category": {
      "en": "Schools",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "exhibition-hall-walls",
    "order": 7,
    "isActive": false,
    "title": {
      "en": "Exhibition hall walls",
      "ar": ""
    },
    "category": {
      "en": "Halls",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "training-room-partition",
    "order": 8,
    "isActive": false,
    "title": {
      "en": "Training room partition",
      "ar": ""
    },
    "category": {
      "en": "Schools",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "meeting-room-wall",
    "order": 9,
    "isActive": false,
    "title": {
      "en": "Meeting room wall",
      "ar": ""
    },
    "category": {
      "en": "Offices",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "hotel-function-room",
    "order": 10,
    "isActive": false,
    "title": {
      "en": "Hotel function room",
      "ar": ""
    },
    "category": {
      "en": "Hotels",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  },
  {
    "slug": "community-hall-divider",
    "order": 11,
    "isActive": false,
    "title": {
      "en": "Community hall divider",
      "ar": ""
    },
    "category": {
      "en": "Halls",
      "ar": ""
    },
    "image": {
      "url": "",
      "publicId": ""
    }
  }
];
export const seedGalleryItem = async (_req: Request, res: Response) => {
  try {
    await GalleryItem.init();
    let inserted = 0;
    for (const item of DEFAULT_DATA) {
      try {
        const now = new Date();
        const result = await GalleryItem.updateOne(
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

export const getGalleryItem = async (_req: Request, res: Response) => {
  try { return ok(res, await GalleryItem.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getAdminGalleryItem = async (_req: Request, res: Response) => {
  try { return ok(res, await GalleryItem.find().sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getGalleryItemById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const filter = isValidObjectId(id)
      ? { $or: [{ _id: id }, { slug: id }], isActive: true }
      : { slug: id, isActive: true };
    const data = await GalleryItem.findOne(filter).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const getAdminGalleryItemById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const data = await GalleryItem.findById(id).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const createGalleryItem = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = createGalleryItemSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    const doc = new GalleryItem(fields);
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

export const updateGalleryItem = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = updateGalleryItemSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    if (!Object.keys(fields).length && imageUrl === undefined && !req.file) return fail(res, 400, "No content supplied");
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await GalleryItem.findById(id);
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

export const deleteGalleryItem = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await GalleryItem.findByIdAndDelete(id);
    if (!doc) return fail(res, 404, "Record not found");
    await cleanup(doc.image?.publicId);
    return ok(res, { _id: doc._id, deleted: true });
  } catch (error) { return errorResponse(res, error); }
};
