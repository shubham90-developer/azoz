import type { Request, Response } from "express";
import { z } from "zod";
import {
  SiteSettings,
  defaults,
  linkKeys,
  localizedKeys,
  mediaKeys,
  socialKeys,
  stringKeys,
} from "./model";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";

const FILTER = { singleton: "site-settings" };

const text = z.string().max(3000);
const localized = z.object({ en: text, ar: text });
// blocks javascript: and data: links
const href = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (v) => !v || /^(\/|#|https?:\/\/|mailto:|tel:)/i.test(v),
    "Invalid link: start with /, # or http(s)://",
  );
const links = z.array(z.object({ label: localized, href })).max(20);

const shape: Record<string, z.ZodType> = {
  socials: z.object(
    Object.fromEntries(socialKeys.map((k) => [k, href.default("")])),
  ),
  serviceCards: z
    .array(z.object({ label: localized, tag: localized, href, image: href }))
    .max(12),
};
localizedKeys.forEach((k) => (shape[k] = localized));
stringKeys.forEach(
  (k) =>
    (shape[k] = k.endsWith("Url") && k !== "mapEmbedUrl" ? href : text.trim()),
);
linkKeys.forEach((k) => (shape[k] = links));
const schema = z.object(shape).partial();

// Creates the document once, and adds new fields to a document saved earlier.
// lean() reads the stored data without schema defaults, so missing fields are detected.
const getOrCreate = async () => {
  const raw = await SiteSettings.findOneAndUpdate(
    FILTER,
    { $setOnInsert: defaults },
    { upsert: true, returnDocument: "after" },
  ).lean();
  const missing = Object.entries(defaults).filter(
    ([key]) => (raw as Record<string, unknown> | null)?.[key] === undefined,
  );
  if (missing.length)
    await SiteSettings.updateOne(FILTER, { $set: Object.fromEntries(missing) });
  return SiteSettings.findOne(FILTER);
};

export const getSettings = async (_req: Request, res: Response) => {
  try {
    res.json({ success: true, data: await getOrCreate() });
  } catch {
    res
      .status(500)
      .json({ success: false, message: "Unable to fetch settings" });
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  const uploaded: string[] = [];
  const fail = (status: number, message: string) =>
    res.status(status).json({ success: false, message });
  try {
    let body = req.body;
    if (typeof body?.data === "string") body = JSON.parse(body.data);

    // accept the whole <iframe> code for the map and keep only its src
    if (typeof body?.mapEmbedUrl === "string")
      body.mapEmbedUrl =
        /src="([^"]+)"/.exec(body.mapEmbedUrl)?.[1] ?? body.mapEmbedUrl;

    const parsed = schema.safeParse(body);
    if (!parsed.success)
      return fail(
        400,
        parsed.error.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join(", "),
      );

    const current = await getOrCreate();
    const update: Record<string, unknown> = { ...parsed.data };
    const files = (req.files ?? {}) as Record<
      string,
      Express.Multer.File[] | undefined
    >;
    const replaced: string[] = [];

    for (const key of mediaKeys) {
      const file = files[key]?.[0];
      if (!file) continue;
      if (!file.mimetype.startsWith("image/"))
        return fail(400, "Only images are allowed");
      const result = await uploadBuffer(
        file.buffer,
        "azoz/site-settings",
        "image",
      );
      uploaded.push(result.publicId);
      update[key] = result;
      const old = (current?.get(key) as { publicId?: string } | undefined)
        ?.publicId;
      if (old) replaced.push(old);
    }

    const data = await SiteSettings.findOneAndUpdate(
      FILTER,
      { $set: update },
      { returnDocument: "after", runValidators: true },
    );
    replaced.forEach(
      (id) => void deleteFromCloudinary(id, "image").catch(() => undefined),
    );
    res.json({ success: true, message: "Settings updated", data });
  } catch {
    uploaded.forEach(
      (id) => void deleteFromCloudinary(id, "image").catch(() => undefined),
    );
    fail(500, "Unable to update settings");
  }
};
