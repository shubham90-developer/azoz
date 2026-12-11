import type { Request, Response } from "express";
import type { ZodError } from "zod";
import { HomeAbout } from "./homeAbout.model";
import { makeDefaultHomeAbout } from "./homeAbout.defaults";
import { updateHomeAboutSchema } from "./homeAbout.validation";
import { IMAGE_COUNT, type IMedia } from "./homeAbout.interface";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";

const SINGLETON = "home-about";
const FOLDER = "azoz/home-about";

/* ---------- helpers ---------- */

const sendError = (res: Response, status: number, message: string) => {
  res.status(status).json({ status: "error", message });
};

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";

const zodMessage = (error: ZodError) =>
  error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");

// Multipart bodies send objects and arrays as JSON strings. Parse them back.
const normalizeBody = (body: Record<string, unknown>) => {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body ?? {})) {
    if (typeof value === "string" && /^[\[{]/.test(value.trim())) {
      try {
        out[key] = JSON.parse(value);
        continue;
      } catch {
        // not valid JSON: keep the raw string, validation will report it
      }
    }
    out[key] = value;
  }
  return out;
};

// Returns the one document, creating it with the defaults the first time
const getHomeAbout = () =>
  HomeAbout.findOneAndUpdate(
    { singleton: SINGLETON },
    { $setOnInsert: makeDefaultHomeAbout() },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

// Deletes a Cloudinary file. Entries that were never uploaded are skipped.
const removeFromCloud = (image: IMedia | undefined) => {
  if (!image?.publicId) return;
  void deleteFromCloudinary(image.publicId, "image").catch(() => undefined);
};

/* ---------- public ---------- */

// GET /home-about
export const getHomeAboutContent = async (_req: Request, res: Response) => {
  try {
    const doc = await getHomeAbout();
    if (!doc) {
      sendError(res, 404, "Content not found");
      return;
    }
    res.status(200).json({ status: "success", data: doc });
  } catch (error) {
    sendError(res, 500, errorMessage(error));
  }
};

/* ---------- admin (protected by requireAdmin in the route) ---------- */

// PATCH /home-about
// Body: multipart or JSON. Text fields are JSON strings in multipart.
// Optional files: "image0" (first picture) and "image1" (second picture).
export const updateHomeAboutContent = async (req: Request, res: Response) => {
  const uploaded: (IMedia | undefined)[] = Array.from({ length: IMAGE_COUNT });

  try {
    const parsed = updateHomeAboutSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) {
      sendError(res, 400, zodMessage(parsed.error));
      return;
    }

    const doc = await getHomeAbout();
    if (!doc) {
      sendError(res, 404, "Content not found");
      return;
    }

    const d = parsed.data;
    if (d.badge) doc.badge = d.badge;
    if (d.title) doc.title = d.title;
    if (d.paragraphs) doc.paragraphs = d.paragraphs;
    if (d.chips) doc.chips = d.chips;
    if (d.experience) doc.experience = d.experience;
    if (d.primaryButton) doc.primaryButton = d.primaryButton;
    if (d.secondaryButton) doc.secondaryButton = d.secondaryButton;
    if (d.images) {
      d.images.forEach((img, i) => {
        doc.images[i].alt = img.alt;
      });
    }

    // New pictures: upload first, swap them in, remove the old files after saving
    const files = (req.files ?? {}) as Record<string, Express.Multer.File[] | undefined>;
    const previous: (IMedia | undefined)[] = Array.from({ length: IMAGE_COUNT });

    for (let i = 0; i < IMAGE_COUNT; i++) {
      const file = files[`image${i}`]?.[0];
      if (!file) continue;
      uploaded[i] = await uploadBuffer(file.buffer, FOLDER, "image");
      previous[i] = { url: doc.images[i].image.url, publicId: doc.images[i].image.publicId };
      doc.images[i].image = uploaded[i]!;
    }

    await doc.save();

    previous.forEach((old, i) => {
      if (uploaded[i]) removeFromCloud(old);
    });

    res.status(200).json({ status: "success", data: doc });
  } catch (error) {
    // do not keep orphaned pictures if the save failed
    uploaded.forEach((img) => removeFromCloud(img));
    sendError(res, 500, errorMessage(error));
  }
};
