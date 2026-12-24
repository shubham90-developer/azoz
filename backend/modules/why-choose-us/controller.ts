import type { Request, Response } from "express";
import { WhyChooseUs } from "./model";
import { updateWhyChooseUsSchema } from "./validation";
import type { WhyChooseUsData } from "./interface";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";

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
  console.error("[why-choose-us]", error);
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
const folder = "azoz/why-choose-us";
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

const DEFAULT_DATA: WhyChooseUsData = {
  "title": {
    "en": "A Behind-the-Scenes Look at Our Agency",
    "ar": "نظرة من الداخل على وكالتنا"
  },
  "paragraphs": [
    {
      "en": "ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE is one of the leading providers of Operable Wall Systems, Movable Partitions, and Acoustic Sliding Folding Partition Solutions across the UAE and GCC region. Backed by over 20 years of international expertise from AZOZ Operable Wall, we deliver innovative Flexible Space Management Solutions for hotels, banquet halls, conference rooms, offices, educational institutions, and commercial interiors.",
      "ar": "تعد ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE من الشركات الرائدة في توفير أنظمة الجدران المتحركة، والقواطع القابلة للإزاحة، وحلول القواطع الصوتية المنزلقة والمطوية في الإمارات ودول مجلس التعاون الخليجي. وبفضل أكثر من 20 عاما من الخبرة الدولية من AZOZ Operable Wall، نقدم حلول إدارة مساحات مرنة ومبتكرة للفنادق وقاعات الولائم وغرف الاجتماعات والمكاتب والمؤسسات التعليمية والمساحات التجارية."
    },
    {
      "en": "Our premium Acoustic Operable Wall Systems are engineered for Maximum Space Flexibility, Superior Sound Insulation, Seamless Operation, and Modern Architectural Integration. Combining advanced engineering, durable materials, and customized solutions, we create intelligent multifunctional spaces designed for performance, efficiency, and long-term reliability across the UAE market.",
      "ar": "صُممت أنظمة الجدران الصوتية المتحركة المتميزة لدينا لتوفير أقصى مرونة في المساحات، وعزل صوتي فائق، وتشغيل سلس، وتكامل معماري عصري. نجمع بين الهندسة المتقدمة والمواد المتينة والحلول المخصصة لنصمم مساحات متعددة الوظائف تتميز بالأداء والكفاءة والموثوقية على المدى الطويل في السوق الإماراتي."
    }
  ],
  "features": [
    {
      "en": "Engineering Excellence & Custom Design",
      "ar": "التميز الهندسي والتصميم المخصص"
    },
    {
      "en": "Flexible Space Management Solutions",
      "ar": "حلول إدارة المساحات المرنة"
    },
    {
      "en": "Advanced Operable Wall Systems",
      "ar": "أنظمة الجدران المتحركة المتقدمة"
    },
    {
      "en": "High STC Acoustic Performance",
      "ar": "أداء عزل صوتي عالٍ (STC)"
    }
  ],
  "image": {
    "url": "/img/home-banner/6.png",
    "publicId": ""
  }
};
const getOrCreate = async () => {
  const existing = await WhyChooseUs.findOne({ singleton: "why-choose-us" });
  if (existing) return existing;
  // Initialize once. Reading a page must not modify its updatedAt timestamp.
  await WhyChooseUs.init();
  const now = new Date();
  try {
    return await WhyChooseUs.findOneAndUpdate(
      { singleton: "why-choose-us" },
      { $setOnInsert: { ...DEFAULT_DATA, createdAt: now, updatedAt: now } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true, runValidators: true, timestamps: false },
    ).orFail();
  } catch (error: unknown) {
    if ((error as { code?: number }).code === 11000)
      return WhyChooseUs.findOne({ singleton: "why-choose-us" }).orFail();
    throw error;
  }
};

export const getWhyChooseUs = async (_req: Request, res: Response) => {
  try { return ok(res, await getOrCreate()); }
  catch (error) { return errorResponse(res, error); }
};

export const updateWhyChooseUs = async (req: Request, res: Response) => {
  let uploadedId: string | undefined;
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = updateWhyChooseUsSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const invalidFile = fileError(req);
    if (invalidFile) return fail(res, 400, invalidFile);
    const { imageUrl, ...fields } = parsed.data;
    if (!Object.keys(fields).length && imageUrl === undefined && !req.file) return fail(res, 400, "No content supplied");
    const doc = await getOrCreate();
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
