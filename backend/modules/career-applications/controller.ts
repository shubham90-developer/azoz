import type { Request, Response } from "express";
import { Types, type QueryFilter } from "mongoose";
import { Career } from "../careers/model";
import type { ICareerApplication } from "./interface";
import { CareerApplication } from "./model";
import {
  listApplicationsSchema,
  objectIdSchema,
  submitApplicationSchema,
  updateApplicationStatusSchema,
  validateResume,
} from "./validation";
import type { ZodError } from "zod";

const ok = (res: Response, data: unknown, status = 200) =>
  res.status(status).json({ status: "success", data });

const fail = (res: Response, code: number, message: string) =>
  res.status(code).json({ status: "error", message });

const validationMessage = (error: ZodError) =>
  error.issues.map((issue) => issue.message).join("; ");

const isDuplicate = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === 11000;

const handleError = (res: Response, error: unknown) => {
  // Do not expose candidate records, resume content or infrastructure details
  // to a public client, or log the complete error object with PII.
  if (isDuplicate(error))
    return fail(res, 409, "You have already applied for this position.");
  const name = error instanceof Error ? error.name : "UnknownError";
  console.error("[career-applications]", name);
  return fail(res, 500, "Unable to process the application. Please try again.");
};

const safeId = (req: Request) => objectIdSchema.safeParse(req.params.id);
const escapeRegex = (value: string) =>
  value.replace(/[.*+?^$\{\}()|[\]\\]/g, "\\$&");

// Public: submit an application. The job must exist and be active.
export const submitApplication = async (req: Request, res: Response) => {
  try {
    const parsed = submitApplicationSchema.safeParse(req.body);
    if (!parsed.success) return fail(res, 400, validationMessage(parsed.error));
    if (!req.file) return fail(res, 400, "Resume is required.");

    const resume = validateResume(req.file);
    if (!resume)
      return fail(
        res,
        400,
        "Upload a valid PDF, DOC or DOCX file (maximum 5 MB).",
      );

    const { careerId, name, email, phone, message } = parsed.data;
    const filter = Types.ObjectId.isValid(careerId)
      ? { isActive: true, $or: [{ _id: careerId }, { slug: careerId }] }
      : { isActive: true, slug: careerId };

    const career = await Career.findOne(filter).select("_id slug title").lean();
    if (!career) return fail(res, 404, "This position is not available.");

    const position = {
      en: career.title.en || career.title.ar,
      ar: career.title.ar || "",
    };

    // The unique job/email index prevents duplicate concurrent submissions.
    await CareerApplication.init();
    const application = await CareerApplication.create({
      careerId: career._id,
      careerSlug: career.slug,
      position,
      name,
      email,
      phone,
      message,
      status: "pending",
      resume,
    });

    return ok(
      res,
      {
        applicationId: String(application._id),
        status: application.status,
        createdAt: application.createdAt,
      },
      201,
    );
  } catch (error) {
    return handleError(res, error);
  }
};

// Admin: paginated application listing without resume file bytes.
export const getApplications = async (req: Request, res: Response) => {
  try {
    const parsed = listApplicationsSchema.safeParse(req.query);
    if (!parsed.success) return fail(res, 400, validationMessage(parsed.error));
    const { page, limit, status, careerId, search } = parsed.data;

    const filter: QueryFilter<ICareerApplication> = {};
    if (status) filter.status = status;
    if (careerId) filter.careerId = new Types.ObjectId(careerId);
    if (search) {
      const expression = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: expression },
        { email: expression },
        { phone: expression },
        { "position.en": expression },
        { "position.ar": expression },
      ];
    }

    const [items, total] = await Promise.all([
      CareerApplication.find(filter)
        .select("-resume.buffer")
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      CareerApplication.countDocuments(filter),
    ]);

    return ok(res, {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Admin: application details (resume metadata only).
export const getApplicationById = async (req: Request, res: Response) => {
  try {
    const id = safeId(req);
    if (!id.success) return fail(res, 400, "Invalid application ID.");

    const application = await CareerApplication.findById(id.data)
      .select("-resume.buffer")
      .lean();
    if (!application) return fail(res, 404, "Application not found.");
    return ok(res, application);
  } catch (error) {
    return handleError(res, error);
  }
};

// Admin: download the actual file. There is no public media URL.
export const downloadResume = async (req: Request, res: Response) => {
  try {
    const id = safeId(req);
    if (!id.success) return fail(res, 400, "Invalid application ID.");

    const application = await CareerApplication.findById(id.data).select(
      "resume.fileName resume.mimeType resume.size +resume.buffer",
    );

    if (!application?.resume?.buffer)
      return fail(res, 404, "Resume not found.");

    res.attachment(application.resume.fileName);
    // Force download, never inline rendering of an untrusted uploaded file.
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    return res.send(application.resume.buffer);
  } catch (error) {
    return handleError(res, error);
  }
};

// Admin: update the application workflow status.
export const updateApplicationStatus = async (req: Request, res: Response) => {
  try {
    const id = safeId(req);
    if (!id.success) return fail(res, 400, "Invalid application ID.");
    const parsed = updateApplicationStatusSchema.safeParse(req.body);
    if (!parsed.success) return fail(res, 400, validationMessage(parsed.error));

    const application = await CareerApplication.findByIdAndUpdate(
      id.data,
      { $set: { status: parsed.data.status } },
      { returnDocument: "after", runValidators: true },
    )
      .select("-resume.buffer")
      .lean();

    if (!application) return fail(res, 404, "Application not found.");
    return ok(res, application);
  } catch (error) {
    return handleError(res, error);
  }
};

// Admin: permanently remove an application and its stored resume together.
export const deleteApplication = async (req: Request, res: Response) => {
  try {
    const id = safeId(req);
    if (!id.success) return fail(res, 400, "Invalid application ID.");

    const result = await CareerApplication.deleteOne({ _id: id.data });
    if (!result.deletedCount) return fail(res, 404, "Application not found.");
    return ok(res, { deleted: true });
  } catch (error) {
    return handleError(res, error);
  }
};
