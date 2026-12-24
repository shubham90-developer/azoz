import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { Testimonial } from "./model";
import { updateTestimonialSchema, createTestimonialSchema } from "./validation";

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
  console.error("[testimonials]", error);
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

export const getTestimonial = async (_req: Request, res: Response) => {
  try { return ok(res, await Testimonial.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getAdminTestimonial = async (_req: Request, res: Response) => {
  try { return ok(res, await Testimonial.find().sort({ order: 1, createdAt: 1 }).lean()); }
  catch (error) { return errorResponse(res, error); }
};

export const getTestimonialById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const filter = isValidObjectId(id)
      ? { $or: [{ _id: id }, { slug: id }], isActive: true }
      : { slug: id, isActive: true };
    const data = await Testimonial.findOne(filter).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const getAdminTestimonialById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const data = await Testimonial.findById(id).lean();
    return data ? ok(res, data) : fail(res, 404, "Record not found");
  } catch (error) { return errorResponse(res, error); }
};

export const createTestimonial = async (req: Request, res: Response) => {
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = createTestimonialSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const fields = parsed.data;
    const doc = new Testimonial(fields);
    await doc.save();
    return ok(res, doc, 201);
  } catch (error) {
    return errorResponse(res, error);
  }
};

export const updateTestimonial = async (req: Request, res: Response) => {
  try {
    let body: unknown;
    try { body = parseBody(req); } catch { return fail(res, 400, "Invalid JSON data"); }
    const parsed = updateTestimonialSchema.safeParse(body);
    if (!parsed.success) return fail(res, 400, zodMessage(parsed.error));
    const fields = parsed.data;
    if (!Object.keys(fields).length) return fail(res, 400, "No content supplied");
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await Testimonial.findById(id);
    if (!doc) return fail(res, 404, "Record not found");
    doc.set(fields);
    await doc.save();
    return ok(res, doc);
  } catch (error) {
    return errorResponse(res, error);
  }
};

export const deleteTestimonial = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) return fail(res, 400, "Invalid record ID");
    const doc = await Testimonial.findByIdAndDelete(id);
    if (!doc) return fail(res, 404, "Record not found");
    return ok(res, { _id: doc._id, deleted: true });
  } catch (error) { return errorResponse(res, error); }
};
