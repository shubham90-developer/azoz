import { Request, Response } from "express";
import { DynamicInsight, InsightField } from "./model";
import {
  HttpError,
  LANGS,
  MAX_FIELDS,
  type FieldShape,
  type ILocalizedMedia,
  type IMedia,
} from "./interface";
import {
  buildListQuery,
  buildRecordSchema,
  createFieldSchema,
  fieldRuleError,
  imageFieldName,
  isEmptyValue,
  normalizeBody,
  publicFilter,
  updateFieldSchema,
} from "./validation";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";

const FOLDER = "audit-website/dynamic-insights/images";

/* ================================================================== */
/*  Helpers                                                           */
/* ================================================================== */

const zodMessage = (error: any) =>
  error.issues.map((i: any) => `${i.path.join(".")}: ${i.message}`).join(", ");

// Every error leaves through here, with the same shape as the other modules
const sendError = (res: Response, error: any) => {
  if (error instanceof HttpError) {
    return res
      .status(error.status)
      .json({ status: "error", message: error.message });
  }
  if (error?.code === 11000) {
    return res
      .status(409)
      .json({ status: "error", message: "This item already exists" });
  }
  if (error?.name === "ValidationError" || error?.name === "CastError") {
    return res.status(400).json({ status: "error", message: error.message });
  }
  return res
    .status(500)
    .json({ status: "error", message: error?.message ?? "Server error" });
};

const checkId = (id: string, what: string) => {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new HttpError(400, `Invalid ${what}`);
};

// Plain JSON copy of a document (dates become ISO strings)
const plain = (doc: unknown): Record<string, any> =>
  JSON.parse(JSON.stringify(doc));

const toFieldDto = (doc: unknown) => {
  const { __v, ...rest } = plain(doc);
  return rest;
};

// Dynamic values sit at the top level next to the record's own fields,
// the same flat shape the frontend's Insight types use
const toRecordDto = (doc: unknown) => {
  const { __v, data, ...meta } = plain(doc);
  return { ...(data ?? {}), ...meta };
};

// Defaults for a new field (the rule check needs every key)
const FIELD_DEFAULTS = {
  required: false,
  localized: false,
  filterable: false,
  options: [] as { value: string; label: { en: string; ar: string } }[],
  min: null,
  max: null,
  pattern: "",
  active: true,
  order: 0,
  group: "",
  helpText: { en: "", ar: "" },
  placeholder: { en: "", ar: "" },
};

// Drops keys whose value is undefined (keys that were not sent)
const definedOnly = <T extends object>(obj: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

const loadFields = async (activeOnly: boolean): Promise<FieldShape[]> =>
  (await InsightField.find(activeOnly ? { active: true } : {})
    .sort({ order: 1, key: 1 })
    .lean()) as unknown as FieldShape[];

// Finds every publicId inside a value (nested lists included)
const collectPublicIds = (value: any, out: string[] = []): string[] => {
  if (Array.isArray(value)) {
    value.forEach((v) => collectPublicIds(v, out));
  } else if (value && typeof value === "object") {
    if (typeof value.publicId === "string" && value.publicId)
      out.push(value.publicId);
    Object.values(value).forEach((v) => collectPublicIds(v, out));
  }
  return out;
};

const removeFromCloudinary = (publicIds: string[]) =>
  Promise.allSettled(publicIds.map((id) => deleteFromCloudinary(id, "image")));

const hasValues = async (key: string) =>
  Boolean(await DynamicInsight.exists({ [`data.${key}`]: { $exists: true } }));

// Multer's upload.any() gives a list. Keeps the first file per field name.
const fileMap = (req: Request) => {
  const map = new Map<string, Express.Multer.File>();
  const files = Array.isArray(req.files) ? req.files : [];
  for (const file of files) {
    if (!map.has(file.fieldname)) map.set(file.fieldname, file);
  }
  return map;
};

// Rejects files whose name is not <imageField>En or <imageField>Ar
const assertKnownFiles = (req: Request, fields: FieldShape[]) => {
  const allowed = new Set(
    fields
      .filter((f) => f.type === "image")
      .flatMap((f) => LANGS.map((lang) => imageFieldName(f.key, lang))),
  );
  const files = Array.isArray(req.files) ? req.files : [];
  for (const file of files) {
    if (!allowed.has(file.fieldname)) {
      throw new HttpError(400, `${file.fieldname}: not an image field`);
    }
  }
};

// Uploads one image. `uploaded` remembers it so it can be removed if the request fails.
const uploadImage = async (
  file: Express.Multer.File | undefined,
  uploaded: string[],
): Promise<IMedia | null> => {
  if (!file) return null;
  if (!file.mimetype.startsWith("image/")) {
    throw new HttpError(400, `${file.fieldname}: must be an image`);
  }
  const result = await uploadBuffer(file.buffer, FOLDER, "image");
  uploaded.push(result.publicId);
  return { url: result.url, publicId: result.publicId };
};

// Removes duplicate entries from multiselect lists
const normalizeValue = (value: unknown) =>
  Array.isArray(value) ? [...new Set(value)] : value;

// "clear": ["subtitle","coverImage"], a JSON list, or one key in form-data
const parseClear = (raw: unknown, fields: FieldShape[]): string[] => {
  if (raw === undefined || raw === null || raw === "") return [];
  let list: unknown = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      list = raw;
    }
  }
  const items: unknown[] = Array.isArray(list) ? list : [list];
  const keys = new Set(fields.map((f) => f.key));
  for (const item of items) {
    if (typeof item !== "string" || !keys.has(item)) {
      throw new HttpError(400, `clear: unknown field ${String(item)}`);
    }
  }
  return [...new Set(items as string[])];
};

// Reads the body and validates it against the current fields
const parseBody = (
  req: Request,
  fields: FieldShape[],
  mode: "create" | "update",
) => {
  const body = normalizeBody(
    (req.body ?? {}) as Record<string, unknown>,
    fields,
  );
  const clear = parseClear(req.body?.clear, fields);

  // Clearing a text, number or list field means sending null.
  // Images are handled with the files, not here.
  for (const key of clear) {
    const field = fields.find((f) => f.key === key);
    if (field && field.type !== "image") body[key] = null;
  }

  const parsed = buildRecordSchema(fields, mode).safeParse(body);
  if (!parsed.success) throw new HttpError(400, zodMessage(parsed.error));

  return { values: parsed.data as Record<string, any>, clear };
};

// Required fields must hold a value once saved. A required image needs the English one.
const assertRequired = (
  fields: FieldShape[],
  data: Record<string, unknown>,
) => {
  const missing = fields
    .filter((f) => {
      if (!f.required) return false;
      if (f.type === "image") {
        return !(data[f.key] as ILocalizedMedia | undefined)?.en?.length;
      }
      return isEmptyValue(data[f.key]);
    })
    .map((f) => `${f.key}: is required`);
  if (missing.length) throw new HttpError(400, missing.join(", "));
};

/* ================================================================== */
/*  Field definitions                                                 */
/* ================================================================== */

// GET /dynamic-insights/fields  (public: active fields only, used to build forms)
export const getFields = async (_req: Request, res: Response) => {
  try {
    const fields = await InsightField.find({ active: true })
      .sort({ order: 1, key: 1 })
      .lean();
    res.status(200).json({ status: "success", data: fields.map(toFieldDto) });
  } catch (error) {
    sendError(res, error);
  }
};

// GET /dynamic-insights/admin/fields  (includes inactive fields)
export const getAdminFields = async (_req: Request, res: Response) => {
  try {
    const fields = await InsightField.find().sort({ order: 1, key: 1 }).lean();
    res.status(200).json({ status: "success", data: fields.map(toFieldDto) });
  } catch (error) {
    sendError(res, error);
  }
};

// POST /dynamic-insights/fields  (JSON)
export const createField = async (req: Request, res: Response) => {
  try {
    const parsed = createFieldSchema.safeParse(req.body ?? {});
    if (!parsed.success) throw new HttpError(400, zodMessage(parsed.error));

    const input = { ...FIELD_DEFAULTS, ...definedOnly(parsed.data) };

    const ruleError = fieldRuleError(input as unknown as FieldShape);
    if (ruleError) throw new HttpError(400, ruleError);

    if ((await InsightField.countDocuments()) >= MAX_FIELDS) {
      throw new HttpError(409, `At most ${MAX_FIELDS} fields are allowed`);
    }

    const field = await InsightField.create(input);
    res.status(201).json({ status: "success", data: toFieldDto(field) });
  } catch (error) {
    sendError(res, error);
  }
};

// PATCH /dynamic-insights/fields/:id  (JSON, send only what changes)
// The key never changes. Type and localization can change only while no insight holds a value for the field.
export const updateField = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    checkId(id, "field id");

    const parsed = updateFieldSchema.safeParse(req.body ?? {});
    if (!parsed.success) throw new HttpError(400, zodMessage(parsed.error));

    const field = await InsightField.findById(id);
    if (!field) throw new HttpError(404, "Field not found");

    const patch = definedOnly(parsed.data) as Record<string, any>;

    // switching away from select / multiselect drops the options
    if (
      patch.type !== undefined &&
      patch.type !== "select" &&
      patch.type !== "multiselect" &&
      patch.options === undefined
    ) {
      patch.options = [];
    }

    const draft = { ...field.toObject(), ...patch } as unknown as FieldShape;
    const ruleError = fieldRuleError(draft);
    if (ruleError) throw new HttpError(400, ruleError);

    const structural =
      (patch.type !== undefined && patch.type !== field.type) ||
      (patch.localized !== undefined && patch.localized !== field.localized);
    if (structural && (await hasValues(field.key))) {
      throw new HttpError(
        409,
        `"${field.key}" already has values, so its type and localization cannot change. Create a new field instead.`,
      );
    }

    field.set(patch);
    await field.save();

    res.status(200).json({ status: "success", data: toFieldDto(field) });
  } catch (error) {
    sendError(res, error);
  }
};

// DELETE /dynamic-insights/fields/:id
// 409 while insights still hold a value for the field.
// ?purge=true removes the field and its values (images are deleted from Cloudinary).
// To hide a field and keep its data, PATCH it with { "active": false } instead.
export const deleteField = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    checkId(id, "field id");

    const field = await InsightField.findById(id).lean();
    if (!field) throw new HttpError(404, "Field not found");

    const path = `data.${field.key}`;
    const count = await DynamicInsight.countDocuments({
      [path]: { $exists: true },
    });

    if (count > 0 && req.query.purge !== "true") {
      throw new HttpError(
        409,
        `${count} insight(s) have a value for "${field.key}". Add ?purge=true to remove the field and its values, or set active to false instead.`,
      );
    }

    let publicIds: string[] = [];
    if (count > 0) {
      if (field.type === "image") {
        const rows = await DynamicInsight.find({ [path]: { $exists: true } })
          .select("data")
          .lean();
        publicIds = rows.flatMap((row: any) =>
          collectPublicIds(row.data?.[field.key]),
        );
      }
      await DynamicInsight.updateMany(
        { [path]: { $exists: true } },
        { $unset: { [path]: "" } },
      );
    }

    await InsightField.deleteOne({ _id: id });
    await removeFromCloudinary(publicIds);

    res.status(200).json({
      status: "success",
      message: "Field deleted",
      valuesRemoved: count,
    });
  } catch (error) {
    sendError(res, error);
  }
};

/* ================================================================== */
/*  Insights (records)                                                */
/* ================================================================== */

// GET /dynamic-insights?page&limit&search&sortBy&sortOrder&filters  (published only)
export const getRecords = async (req: Request, res: Response) => {
  try {
    const fields = await loadFields(true);
    const q = buildListQuery(req.query, fields, true);

    const [total, items] = await Promise.all([
      DynamicInsight.countDocuments(q.filter),
      DynamicInsight.find(q.filter)
        .sort(q.sort)
        .skip(q.skip)
        .limit(q.limit)
        .lean(),
    ]);

    res.status(200).json({
      status: "success",
      data: {
        items: items.map(toRecordDto),
        page: q.page,
        limit: q.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / q.limit)),
      },
    });
  } catch (error) {
    sendError(res, error);
  }
};

// GET /dynamic-insights/admin/list?status&page&limit&search&sortBy&sortOrder&filters  (drafts included)
export const getAdminRecords = async (req: Request, res: Response) => {
  try {
    const fields = await loadFields(true);
    const q = buildListQuery(req.query, fields, false);

    const [total, items] = await Promise.all([
      DynamicInsight.countDocuments(q.filter),
      DynamicInsight.find(q.filter)
        .sort(q.sort)
        .skip(q.skip)
        .limit(q.limit)
        .lean(),
    ]);

    res.status(200).json({
      status: "success",
      data: {
        items: items.map(toRecordDto),
        page: q.page,
        limit: q.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / q.limit)),
      },
    });
  } catch (error) {
    sendError(res, error);
  }
};

// GET /dynamic-insights/:id  (published and not scheduled)
export const getRecordById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    checkId(id, "record id");

    const record = await DynamicInsight.findOne({
      _id: id,
      ...publicFilter(),
    }).lean();
    if (!record) throw new HttpError(404, "Record not found");

    res.status(200).json({ status: "success", data: toRecordDto(record) });
  } catch (error) {
    sendError(res, error);
  }
};

// GET /dynamic-insights/admin/:id  (any status)
export const getAdminRecordById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    checkId(id, "record id");

    const record = await DynamicInsight.findById(id).lean();
    if (!record) throw new HttpError(404, "Record not found");

    res.status(200).json({ status: "success", data: toRecordDto(record) });
  } catch (error) {
    sendError(res, error);
  }
};

// POST /dynamic-insights  (JSON, or multipart/form-data when there are images)
// Top level: status, publishedAt, order, then one key per field.
// Images: files named <key>En and <key>Ar (same naming as the insights module).
export const createRecord = async (req: Request, res: Response) => {
  const uploaded: string[] = [];
  try {
    const fields = await loadFields(true);
    assertKnownFiles(req, fields);

    const { values } = parseBody(req, fields, "create");
    const { status, publishedAt, order, ...dynamicValues } = values;

    const files = fileMap(req);
    const data: Record<string, unknown> = {};

    for (const field of fields) {
      if (field.type === "image") {
        const media: ILocalizedMedia = { en: [], ar: [] };
        for (const lang of LANGS) {
          const added = await uploadImage(
            files.get(imageFieldName(field.key, lang)),
            uploaded,
          );
          if (added) media[lang] = [added];
        }
        if (media.en.length || media.ar.length) data[field.key] = media;
        continue;
      }
      const value = dynamicValues[field.key];
      if (!isEmptyValue(value)) data[field.key] = normalizeValue(value);
    }

    assertRequired(fields, data);

    const record = await DynamicInsight.create({
      data,
      status,
      publishedAt,
      order,
    });
    res.status(201).json({ status: "success", data: toRecordDto(record) });
  } catch (error) {
    await removeFromCloudinary(uploaded); // don't leave orphaned images behind
    sendError(res, error);
  }
};

// PATCH /dynamic-insights/:id  (JSON or multipart; send only what changes)
// - a sent value replaces the saved one; null or "" clears an optional field
// - a new file for an image language replaces that image (the other language is kept)
// - "clear": ["fieldKey", ...] removes values and images (images in both languages)
export const updateRecord = async (req: Request, res: Response) => {
  const uploaded: string[] = [];
  const replaced: string[] = [];
  try {
    const id = String(req.params.id);
    checkId(id, "record id");

    const record = await DynamicInsight.findById(id);
    if (!record) throw new HttpError(404, "Record not found");

    const fields = await loadFields(true);
    assertKnownFiles(req, fields);

    const { values, clear } = parseBody(req, fields, "update");
    const { status, publishedAt, order, ...dynamicValues } = values;

    const files = fileMap(req);
    const data: Record<string, any> = { ...(record.data ?? {}) };

    for (const field of fields) {
      if (field.type === "image") {
        const current = data[field.key] as ILocalizedMedia | undefined;
        const next: ILocalizedMedia = {
          en: [...(current?.en ?? [])],
          ar: [...(current?.ar ?? [])],
        };
        let touched = false;

        for (const lang of LANGS) {
          const file = files.get(imageFieldName(field.key, lang));
          if (!file && !clear.includes(field.key)) continue;

          touched = true;
          replaced.push(...next[lang].map((m) => m.publicId).filter(Boolean));
          const added = await uploadImage(file, uploaded);
          next[lang] = added ? [added] : [];
        }

        if (touched) {
          if (next.en.length || next.ar.length) data[field.key] = next;
          else delete data[field.key];
        }
        continue;
      }

      const value = dynamicValues[field.key];
      if (value === undefined) continue;
      if (isEmptyValue(value)) delete data[field.key];
      else data[field.key] = normalizeValue(value);
    }

    assertRequired(fields, data);

    if (status !== undefined) record.status = status;
    if (publishedAt !== undefined) record.publishedAt = publishedAt;
    if (order !== undefined) record.order = order;

    record.data = data;
    record.markModified("data");
    await record.save();

    await removeFromCloudinary(replaced);

    res.status(200).json({ status: "success", data: toRecordDto(record) });
  } catch (error) {
    await removeFromCloudinary(uploaded);
    sendError(res, error);
  }
};

// DELETE /dynamic-insights/:id  (also removes its images)
export const deleteRecord = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    checkId(id, "record id");

    const record = await DynamicInsight.findByIdAndDelete(id).lean();
    if (!record) throw new HttpError(404, "Record not found");

    await removeFromCloudinary(collectPublicIds(record.data));

    res.status(200).json({ status: "success", message: "Record deleted" });
  } catch (error) {
    sendError(res, error);
  }
};
