import { Request, Response } from "express";
import { TrustedClients } from "./model";
import { updateTrustedClientsSchemaPartial } from "./validation";
import { IMedia, TrustedClientsTextData } from "./interface";
import { uploadMany, deleteFromCloudinary } from "../../middlewares/upload";

const LOGO_FOLDER = "audit-website/trusted-clients/logos";

// Default content, inserted only when the collection is empty.
// The Arabic text is a translation. Have a native speaker check it.
const DEFAULT_DATA: TrustedClientsTextData = {
  trustedLabel: { en: "Trusted by", ar: "موثوق من قبل" },
  count: { en: "500+", ar: "+500" },
  countLabel: { en: "clients", ar: "عميل" },
  linkLabel: { en: "Our Clients", ar: "عملاؤنا" },
  linkHref: "/clients",
};

// Returns the single document, creating it on first use
const getOrCreate = async () => {
  const existing = await TrustedClients.findOne();
  if (existing) return existing;
  return TrustedClients.create({ ...DEFAULT_DATA, logos: [] });
};

const zodMessage = (error: any) =>
  error.issues.map((i: any) => `${i.path.join(".")}: ${i.message}`).join(", ");

// Multipart bodies send nested objects as JSON strings. Parse them back
// so the Zod schema receives the structure it expects.
const normalizeBody = (body: Record<string, any>) => {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(body)) {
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

// GET /api/trusted-clients  (public)
export const getTrustedClients = async (_req: Request, res: Response) => {
  try {
    const data = await getOrCreate();
    res.status(200).json({ status: "success", data });
  } catch (error: any) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

// PATCH /api/trusted-clients  (multipart/form-data)
// new logo files are added to the existing ones, removePublicIds deletes old ones
export const updateTrustedClients = async (req: Request, res: Response) => {
  try {
    const parsed = updateTrustedClientsSchemaPartial.safeParse(
      normalizeBody(req.body),
    );
    if (!parsed.success) {
      res
        .status(400)
        .json({ status: "error", message: zodMessage(parsed.error) });
      return;
    }

    const doc = await getOrCreate();
    const { removePublicIds = [], ...textFields } = parsed.data;
    const files = req.files as Record<string, any[]> | undefined;

    doc.set(textFields);

    const current: IMedia[] = doc.logos ?? [];
    const keep = current.filter((x) => !removePublicIds.includes(x.publicId));
    const removed = current.filter((x) => removePublicIds.includes(x.publicId));

    const added = await uploadMany(files?.logos, LOGO_FOLDER, "image");

    doc.set(
      "logos",
      [...keep, ...added].map((x) => ({ url: x.url, publicId: x.publicId })),
    );

    await doc.save();
    await Promise.allSettled(
      removed.map((x) => deleteFromCloudinary(x.publicId, "image")),
    );

    res.status(200).json({ status: "success", data: doc });
  } catch (error: any) {
    res.status(500).json({ status: "error", message: error.message });
  }
};
