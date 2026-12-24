import { z } from "zod";
import { APPLICATION_STATUSES } from "./interface";

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

const careerIdentifier = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i, "Invalid job identifier");
export const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");

export const submitApplicationSchema = z
  .object({
    // Accept the current Career MongoDB ID or its slug.
    careerId: careerIdentifier,
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
    phone: z
      .string()
      .trim()
      .min(7)
      .max(40)
      .regex(/^\+?[0-9\s()-]+$/, "Invalid phone number")
      .refine((value) => {
        const count = value.replace(/\D/g, "").length;
        return count >= 7 && count <= 15;
      }, "Phone number must contain 7–15 digits"),
    message: z.string().trim().max(5000).default(""),
    // Compatible with the existing form; the supplied title is never trusted
    // and is replaced by the actual job title from the Careers collection.
    position: z.string().trim().max(300).optional(),
  })
  .strict();

export const applicationStatusSchema = z.enum(APPLICATION_STATUSES);

export const listApplicationsSchema = z
  .object({
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: applicationStatusSchema.optional(),
    careerId: objectIdSchema.optional(),
    search: z.string().trim().max(120).optional(),
  })
  .strict();

export const updateApplicationStatusSchema = z
  .object({
    status: applicationStatusSchema,
  })
  .strict();

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MIME_BY_EXTENSION: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": DOCX_MIME,
};

export const resumeExtension = (name: string) => {
  const extension = /\.(pdf|docx?)$/i.exec(name)?.[0].toLowerCase();
  return extension ?? "";
};

export const supportedResumeFile = (name: string, mimeType: string) => {
  const extension = resumeExtension(name);
  const expected = MIME_BY_EXTENSION[extension];
  // Some browsers report generic binary or ZIP MIME types for Office documents.
  return Boolean(
    expected &&
      (mimeType.toLowerCase() === expected ||
        mimeType.toLowerCase() === "application/octet-stream" ||
        (extension === ".docx" &&
          ["application/zip", "application/x-zip-compressed"].includes(
            mimeType.toLowerCase(),
          ))),
  );
};

// Inspect the ZIP central directory without extracting or decompressing its
// content. A DOCX should be an OOXML Word package, not just any ZIP file.
// This checks format, not malware; downloaded documents stay attachments.
function isWordPackage(buffer: Buffer): boolean {
  if (buffer.length < 22 || buffer.readUInt32LE(0) !== 0x04034b50) return false;
  const lowerBound = Math.max(0, buffer.length - 22 - 65535);
  let end = -1;
  for (let i = buffer.length - 22; i >= lowerBound; i--) {
    if (
      buffer.readUInt32LE(i) === 0x06054b50 &&
      i + 22 + buffer.readUInt16LE(i + 20) === buffer.length
    ) {
      end = i;
      break;
    }
  }
  if (end < 0) return false;
  if (buffer.readUInt16LE(end + 4) !== 0 || buffer.readUInt16LE(end + 6) !== 0)
    return false;
  const count = buffer.readUInt16LE(end + 10);
  if (buffer.readUInt16LE(end + 8) !== count) return false;
  if (count === 0 || count > 10000) return false;
  const size = buffer.readUInt32LE(end + 12);
  let offset = buffer.readUInt32LE(end + 16);
  const centralEnd = offset + size;
  if (centralEnd > end || offset >= centralEnd) return false;

  let contentTypes = false;
  let wordDocument = false;
  for (let i = 0; i < count; i++) {
    if (offset + 46 > centralEnd || buffer.readUInt32LE(offset) !== 0x02014b50)
      return false;
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const next = offset + 46 + nameLength + extraLength + commentLength;
    if (next > centralEnd) return false;
    const name = buffer.toString("utf8", offset + 46, offset + 46 + nameLength);
    if (name === "[Content_Types].xml") contentTypes = true;
    if (name === "word/document.xml") wordDocument = true;
    offset = next;
  }
  return contentTypes && wordDocument && offset === centralEnd;
}

export const validateResume = (file: Express.Multer.File) => {
  if (
    file.size < 1 ||
    file.size > MAX_RESUME_BYTES ||
    file.buffer.length !== file.size ||
    !supportedResumeFile(file.originalname, file.mimetype)
  ) {
    return null;
  }

  const extension = resumeExtension(file.originalname);
  const buffer = file.buffer;
  let valid = false;
  if (extension === ".pdf") {
    valid = buffer.subarray(0, 5).equals(Buffer.from("%PDF-"));
  } else if (extension === ".doc") {
    const ole = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    valid =
      buffer.subarray(0, 8).equals(ole) &&
      buffer.includes(Buffer.from("WordDocument", "utf16le"));
  } else if (extension === ".docx") {
    valid = isWordPackage(buffer);
  }
  if (!valid) return null;

  // Strip path components, control characters and unsafe header characters.
  const leaf = file.originalname.split(/[\\/]/).pop() ?? "resume";
  const stem =
    leaf
      .slice(0, -extension.length)
      .replace(/[\u0000-\u001f\u007f"<>:|?*]/g, "_")
      .trim()
      .slice(0, 150) || "resume";
  return {
    fileName: stem + extension,
    mimeType: MIME_BY_EXTENSION[extension],
    size: file.size,
    buffer,
  };
};
