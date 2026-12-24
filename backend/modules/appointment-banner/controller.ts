import type { Request, Response } from "express";
import { AppointmentBanner } from "./model";
import { updateAppointmentBannerSchema } from "./validation";
import type { AppointmentBannerData } from "./interface";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";

const ok = (res: Response, data: unknown, status = 200) =>
  res.status(status).json({ status: "success", data });
const fail = (res: Response, status: number, message: string) =>
  res.status(status).json({ status: "error", message });
const errorResponse = (res: Response, error: unknown) => {
  const err = error as { code?: number; name?: string; message?: string };
  if (err.code === 11000)
    return fail(res, 409, "Content already exists; refresh and try again");
  if (err.name === "VersionError")
    return fail(res, 409, "Content changed. Refresh and try again.");
  if (err.name === "ValidationError" || err.name === "CastError")
    return fail(res, 400, err.message || "Invalid data");
  console.error("[appointment-banner]", error);
  return fail(res, 500, "Unable to complete request");
};
const zodMessage = (error: {
  issues: { path: PropertyKey[]; message: string }[];
}) =>
  error.issues
    .map((i) => `${i.path.map(String).join(".")}: ${i.message}`)
    .join(", ");

// JSON body, or multipart { data: JSON.stringify(fields), image: File }.
// Individual multipart fields also work if nested values are JSON strings.
const parseBody = (req: Request): unknown => {
  if (!req.is("multipart/form-data")) return req.body ?? {};
  const body = req.body ?? {};
  if (typeof body.data === "string") return JSON.parse(body.data);
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (
      typeof value === "string" &&
      (/^[\[{]/.test(value.trim()) ||
        [
          "order",
          "isActive",
          "latitude",
          "longitude",
          "vacancies",
          "rating",
        ].includes(key))
    ) {
      try {
        out[key] = JSON.parse(value);
        continue;
      } catch {
        /* validation reports the bad field */
      }
    }
    out[key] = value;
  }
  return out;
};
const folder = "azoz/appointment-banner";
const fileError = (req: Request): string | null => {
  if (!req.file) return null;
  if (!req.file.mimetype.startsWith("image/")) return "Only images are allowed";
  if (req.file.size > 10 * 1024 * 1024) return "Image must be 10 MB or smaller";
  return null;
};
const cleanup = async (publicId?: string) => {
  // Only delete Cloudinary media uploaded by this module.
  if (publicId?.startsWith(folder + "/")) {
    try {
      await deleteFromCloudinary(publicId, "image");
    } catch (error) {
      console.error("Cloudinary cleanup failed", error);
    }
  }
};

const DEFAULT_DATA: AppointmentBannerData = {
  title: {
    en: "Altharwaneya Interior Solutions – AZOZ Operable Walls UAE",
    ar: "الثروانية للحلول الداخلية – عزوز للجدران المتحركة في الإمارات",
  },
  description: {
    en: "Advanced operable walls, movable partitions and acoustic sliding folding wall solutions across the UAE & GCC.",
    ar: "حلول متطورة للجدران المتحركة والفواصل المتنقلة والجدران المنزلقة القابلة للطي والعازلة للصوت في الإمارات ودول الخليج.",
  },
  image: {
    url: "/img/breadcrumb/1.png",
    publicId: "",
  },
};
const getOrCreate = async () => {
  const existing = await AppointmentBanner.findOne({
    singleton: "appointment-banner",
  });
  if (existing) return existing;
  // Initialize once. Reading a page must not modify its updatedAt timestamp.
  await AppointmentBanner.init();
  const now = new Date();
  try {
    return await AppointmentBanner.findOneAndUpdate(
      { singleton: "appointment-banner" },
      { $setOnInsert: { ...DEFAULT_DATA, createdAt: now, updatedAt: now } },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
        runValidators: true,
        timestamps: false,
      },
    ).orFail();
  } catch (error: unknown) {
    if ((error as { code?: number }).code === 11000)
      return AppointmentBanner.findOne({
        singleton: "appointment-banner",
      }).orFail();
    throw error;
  }
};

export const getAppointmentBanner = async (_req: Request, res: Response) => {
  try {
    return ok(res, await getOrCreate());
  } catch (error) {
    return errorResponse(res, error);
  }
};

export const updateAppointmentBanner = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try {
      body = parseBody(req);
    } catch {
      return fail(res, 400, "Invalid JSON data");
    }
    const parsed = updateAppointmentBannerSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    if (!Object.keys(fields).length && imageUrl === undefined && !req.file)
      return fail(res, 400, "No content supplied");
    const doc = await getOrCreate();
    const oldId = doc.image?.publicId;
    doc.set(fields);
    if (req.file) {
      const result = await uploadBuffer(req.file.buffer, folder, "image");
      uploadedId = result.publicId;
      doc.set("image", result);
    } else if (imageUrl !== undefined) {
      // An unchanged URL must retain the Cloudinary ID.
      if (imageUrl !== doc.image?.url)
        doc.set("image", { url: imageUrl, publicId: "" });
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
