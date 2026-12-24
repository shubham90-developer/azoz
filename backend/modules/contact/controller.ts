import type { Request, Response } from "express";
import { ContactPage, ContactEnquiry } from "./model";
import { defaults } from "./defaults";
import { contentSchema, enquirySchema, statusSchema } from "./validation";
import { saveFile, removeFile, saveCatalogue, removeCatalogue } from "./upload";
import type { Attachment, ContactContent } from "./interface";
import mongoose from "mongoose";
const filter = { singleton: "contact" };
const getContent = async (): Promise<ContactContent> => {
  const doc = await ContactPage.findOneAndUpdate(
    filter,
    { $setOnInsert: { content: defaults } },
    { upsert: true, returnDocument: "after" },
  );
  const stored = doc!.content as Partial<ContactContent>;
  return {
    ...defaults,
    ...stored,
    ar: { ...defaults.ar, ...stored.ar },
    catalogue: { ...defaults.catalogue, ...stored.catalogue },
  } as ContactContent;
};
export const getContact = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await getContent() });
};
export const updateContact = async (req: Request, res: Response) => {
  const parsed = contentSchema.safeParse(req.body);
  if (!parsed.success)
    return res
      .status(400)
      .json({ success: false, errors: parsed.error.issues });
  await getContent();
  const set: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if (k === "ar" && v) {
      for (const [ak, av] of Object.entries(v)) set[`content.ar.${ak}`] = av;
    } else set[`content.${k}`] = v;
  }
  if (!Object.keys(set).length)
    return res.json({ success: true, data: await getContent() });
  await ContactPage.findOneAndUpdate(
    filter,
    { $set: set },
    { returnDocument: "after" },
  );
  res.json({ success: true, data: await getContent() });
};
export const submit = async (req: Request, res: Response) => {
  const uploaded: Attachment[] = [];
  try {
    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success)
      return res
        .status(400)
        .json({ success: false, errors: parsed.error.issues });
    const content = await getContent();
    const files = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
    const values: Record<string, unknown> = { ...parsed.data };
    for (const [key, field] of Object.entries(content.fields)) {
      const value =
        key === "floorPlan" || key === "sitePhotos"
          ? files[key]?.length
          : values[key];
      if (
        field.required &&
        (value === undefined ||
          value === null ||
          value === "" ||
          ((key === "floorPlan" || key === "sitePhotos") && !value))
      )
        return res
          .status(400)
          .json({ success: false, message: `${field.label} is required` });
    }
    for (const [key, options] of Object.entries(content.options))
      if (
        values[key] &&
        !options.includes(String(values[key])) &&
        !(
          content.ar.options[key as keyof typeof content.ar.options] ?? []
        ).includes(String(values[key]))
      )
        return res
          .status(400)
          .json({ success: false, message: `Invalid ${key}` });
    const attachments: Record<string, Attachment[]> = {
      floorPlan: [],
      sitePhotos: [],
    };
    for (const key of Object.keys(attachments))
      for (const file of files[key] ?? []) {
        const saved = await saveFile(file);
        uploaded.push(saved);
        attachments[key].push(saved);
      }
    const doc = await ContactEnquiry.create({ ...parsed.data, ...attachments });
    res.status(201).json({
      success: true,
      message:
        req.body.language === "ar"
          ? content.ar.successMessage
          : content.successMessage,
      data: { _id: doc._id },
    });
  } catch (err) {
    await Promise.allSettled(uploaded.map(removeFile));
    console.error(err);
    res
      .status(500)
      .json({ success: false, message: "Unable to submit enquiry" });
  }
};
export const list = async (req: Request, res: Response) => {
  const page = Math.max(1, Math.min(10000, Number(req.query.page) || 1));
  const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));
  const status = statusSchema.safeParse({ status: req.query.status });
  const filter = status.success ? status.data : {};
  const [data, total] = await Promise.all([
    ContactEnquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip(Math.floor((page - 1) * limit))
      .limit(Math.floor(limit)),
    ContactEnquiry.countDocuments(filter),
  ]);
  res.json({ success: true, data, total, page, limit });
};
export const updateStatus = async (req: Request, res: Response) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success || !mongoose.isValidObjectId(req.params.id))
    return res
      .status(400)
      .json({ success: false, message: "Invalid ID or status" });
  const data = await ContactEnquiry.findByIdAndUpdate(
    req.params.id,
    { $set: parsed.data },
    { returnDocument: "after" },
  );
  if (!data)
    return res
      .status(404)
      .json({ success: false, message: "Enquiry not found" });
  res.json({ success: true, data });
};

export const deleteEnquiry = async (req: Request, res: Response) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res
      .status(400)
      .json({ success: false, message: "Invalid enquiry ID" });
  const enquiry = await ContactEnquiry.findById(req.params.id);
  if (!enquiry)
    return res
      .status(404)
      .json({ success: false, message: "Enquiry not found" });
  const attachments = [
    ...(enquiry.floorPlan ?? []),
    ...(enquiry.sitePhotos ?? []),
  ] as Attachment[];
  await ContactEnquiry.deleteOne({ _id: enquiry._id });
  await Promise.allSettled(attachments.map(removeFile));
  res.json({
    success: true,
    message: "Quotation enquiry deleted successfully",
  });
};

export const uploadCatalogue = async (req: Request, res: Response) => {
  const lang = req.params.lang;
  if ((lang !== "en" && lang !== "ar") || !req.file)
    return res
      .status(400)
      .json({ success: false, message: "Language and PDF required" });
  if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-")
    return res.status(400).json({ success: false, message: "Invalid PDF" });
  await getContent();
  const saved = await saveCatalogue(req.file);
  let old;
  try {
    old = await ContactPage.findOneAndUpdate(
      filter,
      { $set: { [`content.catalogue.${lang}`]: saved } },
      { returnDocument: "before" },
    );
  } catch (err) {
    await removeCatalogue(saved.publicId).catch(console.error);
    throw err;
  }
  const previous = (old?.content as ContactContent | undefined)?.catalogue?.[
    lang
  ];
  if (previous) await removeCatalogue(previous.publicId).catch(console.error);
  res.json({ success: true, data: await getContent() });
};
export const deleteCatalogue = async (req: Request, res: Response) => {
  const lang = req.params.lang;
  if (lang !== "en" && lang !== "ar")
    return res
      .status(400)
      .json({ success: false, message: "Invalid language" });
  await getContent();
  const old = await ContactPage.findOneAndUpdate(
    filter,
    { $set: { [`content.catalogue.${lang}`]: null } },
    { returnDocument: "before" },
  );
  const previous = (old?.content as ContactContent | undefined)?.catalogue?.[
    lang
  ];
  if (previous) await removeCatalogue(previous.publicId).catch(console.error);
  res.json({ success: true, data: await getContent() });
};
