import { Request, Response } from "express";
import mongoose from "mongoose";
import { Service } from "./model";
import {
  createServiceSchema,
  updateServiceSchema,
  langQuerySchema,
} from "./validation";
import { IMedia, Lang } from "./interface";
import { uploadMany, deleteFromCloudinary } from "../../middlewares/upload";

const LANGS = ["en", "ar"] as const;
const FOLDER = "audit-website/services/images";

// Single-image slots. Multer field names are <key>En and <key>Ar (e.g. cardImageEn).
const SINGLE_MEDIA = ["cardImage", "heroImage", "seoImage"] as const;

const suffix = (lang: Lang) => (lang === "en" ? "En" : "Ar");

/* ---------- helpers ---------- */

const zodMessage = (error: any) =>
  error.issues.map((i: any) => `${i.path.join(".")}: ${i.message}`).join(", ");

// Multipart bodies send nested objects as JSON strings. Parse them back
// so the Zod schemas receive the structure they expect.
const normalizeBody = (body: Record<string, any>) => {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(body ?? {})) {
    if (typeof value === "string" && /^[\[{]/.test(value.trim())) {
      try {
        out[key] = JSON.parse(value);
        continue;
      } catch {
        // not valid JSON, keep the raw string and let validation report it
      }
    }
    out[key] = value;
  }
  return out;
};

// upload.any() puts every file in one array
const getFiles = (req: Request): Express.Multer.File[] =>
  Array.isArray(req.files) ? req.files : [];

const plainMedia = (items: any[] = []): IMedia[] =>
  items.map((m) => ({ url: m.url, publicId: m.publicId ?? "" }));

const ids = (items: IMedia[]) => items.map((m) => m.publicId).filter(Boolean);

// Uploads the first image sent under `fieldName`. `uploaded` remembers what was
// stored so it can be removed again if the request fails later.
const uploadField = async (
  files: Express.Multer.File[],
  fieldName: string,
  uploaded: string[],
): Promise<IMedia[]> => {
  const selected = files
    .filter((f) => f.fieldname === fieldName && f.mimetype.startsWith("image/"))
    .slice(0, 1);
  if (!selected.length) return [];

  const result = plainMedia(await uploadMany(selected, FOLDER, "image"));
  uploaded.push(...ids(result));
  return result;
};

const removeFromCloudinary = (publicIds: string[]) =>
  Promise.allSettled(publicIds.map((id) => deleteFromCloudinary(id, "image")));

// Finds every publicId inside a document (used when deleting a service)
const collectPublicIds = (value: any, out: string[] = []): string[] => {
  if (Array.isArray(value)) {
    value.forEach((v) => collectPublicIds(v, out));
  } else if (value && typeof value === "object") {
    if (typeof value.publicId === "string" && value.publicId) {
      out.push(value.publicId);
    }
    Object.values(value).forEach((v) => collectPublicIds(v, out));
  }
  return out;
};

const toPlain = (doc: unknown) => {
  const plain = JSON.parse(JSON.stringify(doc));
  if (Array.isArray(plain)) plain.forEach((p) => delete p.__v);
  else if (plain) delete plain.__v;
  return plain;
};

// { en, ar } -> the value for one language. If that language is empty
// (e.g. no Arabic image uploaded) it falls back to English.
const localize = (value: any, lang: Lang): any => {
  if (Array.isArray(value)) return value.map((v) => localize(v, lang));

  if (value && typeof value === "object") {
    const keys = Object.keys(value);
    if (keys.length === 2 && "en" in value && "ar" in value) {
      const picked = value[lang];
      const empty =
        picked === undefined ||
        picked === "" ||
        (Array.isArray(picked) && picked.length === 0);
      return empty ? value.en : picked;
    }
    return Object.fromEntries(keys.map((k) => [k, localize(value[k], lang)]));
  }
  return value;
};

const send = (data: unknown, lang?: Lang) =>
  lang ? localize(data, lang) : data;

const handleError = (res: Response, error: any) => {
  if (error?.code === 11000) {
    res.status(409).json({
      status: "error",
      message: "A service with this slug already exists",
    });
    return;
  }
  res.status(500).json({ status: "error", message: error.message });
};

const checkId = (id: string, res: Response) => {
  if (mongoose.isValidObjectId(id)) return true;
  res.status(400).json({ status: "error", message: "Invalid service id" });
  return false;
};

const readLang = (req: Request, res: Response) => {
  const parsed = langQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res
      .status(400)
      .json({ status: "error", message: zodMessage(parsed.error) });
    return { ok: false as const };
  }
  return { ok: true as const, lang: parsed.data.lang };
};

/* ---------- public ---------- */

// GET /api/services?lang=en|ar
// Cards for the /services page and the "other services" carousel. Active services only.
export const getServices = async (req: Request, res: Response) => {
  try {
    const q = readLang(req, res);
    if (!q.ok) return;

    const services = await Service.find({ isActive: true })
      .select("slug order card cardImage")
      .sort({ order: 1, createdAt: 1 });

    res.status(200).json({
      status: "success",
      results: services.length,
      data: send(toPlain(services), q.lang),
    });
  } catch (error: any) {
    handleError(res, error);
  }
};

// GET /api/services/:id?lang=en|ar
// Full detail page. Active services only.
export const getServiceById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!checkId(id, res)) return;

    const q = readLang(req, res);
    if (!q.ok) return;

    const service = await Service.findOne({ _id: id, isActive: true });
    if (!service) {
      res.status(404).json({ status: "error", message: "Service not found" });
      return;
    }

    res
      .status(200)
      .json({ status: "success", data: send(toPlain(service), q.lang) });
  } catch (error: any) {
    handleError(res, error);
  }
};

/* ---------- admin (protected by requireAdmin in the route) ---------- */

// GET /api/services/admin
// Everything, including inactive services, with both languages.
export const getAdminServices = async (_req: Request, res: Response) => {
  try {
    const services = await Service.find().sort({ order: 1, createdAt: 1 });
    res.status(200).json({
      status: "success",
      results: services.length,
      data: toPlain(services),
    });
  } catch (error: any) {
    handleError(res, error);
  }
};

// POST /api/services  (multipart/form-data)
export const createService = async (req: Request, res: Response) => {
  const uploaded: string[] = [];
  try {
    const parsed = createServiceSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) {
      res
        .status(400)
        .json({ status: "error", message: zodMessage(parsed.error) });
      return;
    }

    const files = getFiles(req);
    const { overviewPhotos = [], ...text } = parsed.data;
    const media: Record<string, any> = {};

    for (const key of SINGLE_MEDIA) {
      media[key] = { en: [], ar: [] };
      for (const lang of LANGS) {
        media[key][lang] = await uploadField(
          files,
          `${key}${suffix(lang)}`,
          uploaded,
        );
      }
    }

    media.overviewPhotos = [];
    for (let i = 0; i < overviewPhotos.length; i++) {
      const image: Record<Lang, IMedia[]> = { en: [], ar: [] };
      for (const lang of LANGS) {
        image[lang] = await uploadField(
          files,
          `overviewPhoto${suffix(lang)}_${i}`,
          uploaded,
        );
      }
      media.overviewPhotos.push({
        alt: overviewPhotos[i].alt ?? { en: "", ar: "" },
        image,
      });
    }

    const service = await Service.create({ ...text, ...media });
    res.status(201).json({ status: "success", data: service });
  } catch (error: any) {
    await removeFromCloudinary(uploaded); // don't leave orphaned files behind
    handleError(res, error);
  }
};

// PATCH /api/services/:id  (multipart/form-data)
// - text sections that are sent replace the saved ones
// - a new file for an image slot replaces that slot's image
// - removePublicIds deletes existing images
// - to change the overview photos, send the whole `overviewPhotos` array
//   (existing photos with their _id, new ones without)
export const updateService = async (req: Request, res: Response) => {
  const uploaded: string[] = [];
  try {
    const id = String(req.params.id);
    if (!checkId(id, res)) return;

    const parsed = updateServiceSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) {
      res
        .status(400)
        .json({ status: "error", message: zodMessage(parsed.error) });
      return;
    }

    const service = await Service.findById(id);
    if (!service) {
      res.status(404).json({ status: "error", message: "Service not found" });
      return;
    }

    const { removePublicIds, overviewPhotos, ...text } = parsed.data;
    const files = getFiles(req);
    const toDelete: string[] = [];

    service.set(text);

    // single image slots
    for (const key of SINGLE_MEDIA) {
      for (const lang of LANGS) {
        const path = `${key}.${lang}`;
        const current = plainMedia(service.get(path));

        const removed = current.filter((m) =>
          removePublicIds.includes(m.publicId),
        );
        let next = current.filter((m) => !removePublicIds.includes(m.publicId));
        toDelete.push(...ids(removed));

        const added = await uploadField(
          files,
          `${key}${suffix(lang)}`,
          uploaded,
        );
        if (added.length) {
          toDelete.push(...ids(next));
          next = added;
        }

        service.set(path, next);
      }
    }

    // overview photos
    if (overviewPhotos) {
      const old: any[] = service.get("overviewPhotos") ?? [];
      const oldById = new Map(old.map((p) => [String(p._id), p]));
      const next: any[] = [];

      for (let i = 0; i < overviewPhotos.length; i++) {
        const item = overviewPhotos[i];
        const prev = item._id ? oldById.get(item._id) : undefined;
        const image: Record<Lang, IMedia[]> = { en: [], ar: [] };

        for (const lang of LANGS) {
          const current = plainMedia(prev?.image?.[lang]);
          const removed = current.filter((m) =>
            removePublicIds.includes(m.publicId),
          );
          let kept = current.filter(
            (m) => !removePublicIds.includes(m.publicId),
          );
          toDelete.push(...ids(removed));

          const added = await uploadField(
            files,
            `overviewPhoto${suffix(lang)}_${i}`,
            uploaded,
          );
          if (added.length) {
            toDelete.push(...ids(kept));
            kept = added;
          }
          image[lang] = kept;
        }

        next.push({
          ...(prev ? { _id: prev._id } : {}),
          alt: item.alt ?? prev?.alt ?? { en: "", ar: "" },
          image,
        });
      }

      // photos that were left out of the array are deleted
      const keptIds = new Set(overviewPhotos.map((p) => p._id).filter(Boolean));
      old
        .filter((p) => !keptIds.has(String(p._id)))
        .forEach((p) => toDelete.push(...collectPublicIds(p)));

      service.set("overviewPhotos", next);
    }

    await service.save();
    await removeFromCloudinary(toDelete);

    res.status(200).json({ status: "success", data: service });
  } catch (error: any) {
    await removeFromCloudinary(uploaded);
    handleError(res, error);
  }
};

// DELETE /api/services/:id  (also deletes its images from Cloudinary)
export const deleteService = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!checkId(id, res)) return;

    const service = await Service.findByIdAndDelete(id);
    if (!service) {
      res.status(404).json({ status: "error", message: "Service not found" });
      return;
    }

    await removeFromCloudinary(collectPublicIds(toPlain(service)));

    res.status(200).json({ status: "success", message: "Service deleted" });
  } catch (error: any) {
    handleError(res, error);
  }
};
