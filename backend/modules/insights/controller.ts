import type { Request, Response } from "express";
import mongoose from "mongoose";
import type { ZodError } from "zod";
import {
  deleteFromCloudinary,
  uploadMany,
  type ResourceType,
} from "../../middlewares/upload";
import { Insight, InsightCategory, InsightsContent } from "./model";
import { MAX_SMALL_CARDS } from "./interface";
import type { IMedia, Lang } from "./interface";
import {
  createCategorySchema,
  createInsightSchema,
  createInsightsContentSchema,
  listQuerySchema,
  updateCategorySchema,
  updateInsightSchema,
  updateInsightsContentSchema,
} from "./validation";

/* ────────────────────────────────────────────────────────────────────────────
   Helpers
   ──────────────────────────────────────────────────────────────────────────── */

const LANGS: Lang[] = ["en", "ar"];
const cap = (lang: Lang) => (lang === "en" ? "En" : "Ar");

const FOLDER = "audit-website/insights/images";

type AnyObj = Record<string, unknown>;
type UploadedFile = Express.Multer.File;
type ToDelete = { id: string; type: ResourceType };

// A place in a document that holds { en: IMedia[], ar: IMedia[] }.
//   path  -> where it lives in the document
//   field -> start of the multer field name; "<field>En" / "<field>Ar"
type Slot = { path: string; field: string };

const CONTENT_SLOTS: Slot[] = [
  { path: "listing.banner.image", field: "listingBannerImage" },
  { path: "listing.promo.image", field: "promoImage" },
  { path: "listing.seo.ogImage", field: "listingSeoImage" },
  { path: "detail.banner.image", field: "detailBannerImage" },
  { path: "detail.sidebarCta.image", field: "sidebarCtaImage" },
];

const INSIGHT_SLOTS_MEDIA: Slot[] = [
  { path: "cardImage", field: "cardImage" },
  { path: "coverImage", field: "coverImage" },
  { path: "author.avatar", field: "authorAvatar" },
  { path: "seo.ogImage", field: "seoImage" },
];

// Fields the content route accepts (used by the router)
export const CONTENT_FILE_FIELDS = CONTENT_SLOTS.flatMap(({ field }) =>
  LANGS.map((lang) => ({ name: `${field}${cap(lang)}`, maxCount: 1 })),
);

class HttpError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

// Multipart text fields that hold objects/arrays arrive as JSON strings
const normalizeBody = (body: AnyObj): AnyObj => {
  const result: AnyObj = {};
  for (const [key, value] of Object.entries(body ?? {})) {
    if (typeof value === "string" && /^[[{]/.test(value.trim())) {
      try {
        result[key] = JSON.parse(value);
        continue;
      } catch {
        // keep the original string
      }
    }
    result[key] = value;
  }
  return result;
};

const getFiles = (req: Request): UploadedFile[] => {
  const files = req.files;
  if (!files) return [];
  return Array.isArray(files) ? files : Object.values(files).flat();
};

const zodMessage = (error: ZodError) =>
  error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");

const fail = (res: Response, error: unknown) => {
  if (error instanceof HttpError) {
    return res
      .status(error.status)
      .json({ status: "error", message: error.message });
  }
  // unique index on the slug
  if ((error as { code?: number })?.code === 11000) {
    return res.status(409).json({
      status: "error",
      message: "Another article already uses this slug",
    });
  }
  return res
    .status(500)
    .json({ status: "error", message: (error as Error).message });
};

const bad = (res: Response, message: string, status = 400) =>
  res.status(status).json({ status: "error", message });

const ok = (res: Response, data: unknown, status = 200) =>
  res.status(status).json({ status: "success", data });

const toMedia = (items: IMedia[]): IMedia[] =>
  items.map((m) => ({ url: m.url, publicId: m.publicId ?? "" }));

const mediaIds = (items: IMedia[] = []) =>
  items.map((m) => m.publicId).filter(Boolean);

// Works for Arabic too: keeps letters and digits of any language
const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

// Picks a slug that nobody else uses: "my-title", "my-title-2", ...
const freeSlug = async (
  wanted: string,
  fallback: string,
  taken: (candidate: string) => Promise<boolean>,
) => {
  const base = slugify(wanted) || slugify(fallback) || "insight";
  let candidate = base;
  for (let n = 2; await taken(candidate); n++) candidate = `${base}-${n}`;
  return candidate;
};

// Finds every uploaded file (anything with a publicId) in a document
const collectMedia = (node: unknown, out: ToDelete[] = []): ToDelete[] => {
  if (Array.isArray(node)) {
    node.forEach((n) => collectMedia(n, out));
  } else if (node && typeof node === "object") {
    const obj = node as AnyObj;
    if (typeof obj.publicId === "string" && obj.publicId) {
      out.push({ id: obj.publicId, type: "image" });
    } else {
      Object.values(obj).forEach((v) => collectMedia(v, out));
    }
  }
  return out;
};

const destroyAll = (items: ToDelete[]) =>
  Promise.allSettled(items.map((i) => deleteFromCloudinary(i.id, i.type)));

// Tracks what this request uploaded, so a failed request can undo it
const createUploader = (files: UploadedFile[]) => {
  const uploaded: ToDelete[] = [];

  const upload = async (fieldName: string): Promise<IMedia[]> => {
    const selected = files.filter((f) => f.fieldname === fieldName);
    if (!selected.length) return [];
    const result = toMedia(await uploadMany(selected, FOLDER, "image"));
    result.forEach((m) => uploaded.push({ id: m.publicId, type: "image" }));
    return result;
  };

  const has = (fieldName: string) =>
    files.some((f) => f.fieldname === fieldName);

  return { upload, has, rollback: () => destroyAll(uploaded) };
};

type Uploader = ReturnType<typeof createUploader>;

// Replaces the files of every slot that received a new upload.
// Old files of a replaced slot are queued for deletion.
const applySlots = async (
  doc: mongoose.Document,
  slots: Slot[],
  uploader: Uploader,
  toDelete: ToDelete[],
) => {
  for (const slot of slots) {
    for (const lang of LANGS) {
      const name = `${slot.field}${cap(lang)}`;
      if (!uploader.has(name)) continue;
      const path = `${slot.path}.${lang}`;
      const current = (doc.get(path) ?? []) as IMedia[];
      mediaIds(current).forEach((id) => toDelete.push({ id, type: "image" }));
      doc.set(path, await uploader.upload(name));
    }
  }
};

const isLocalizedPair = (v: unknown) =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v as AnyObj).length === 2 &&
  typeof (v as AnyObj).en === "string" &&
  typeof (v as AnyObj).ar === "string";

// Sets every value of `value` below `path`, one by one. Because only the keys that
// were sent are touched, images stored next to the text are never wiped.
const applyDeep = (doc: mongoose.Document, path: string, value: AnyObj) => {
  for (const [key, v] of Object.entries(value)) {
    const target = `${path}.${key}`;
    if (
      v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      !(v instanceof Date) &&
      !isLocalizedPair(v)
    ) {
      applyDeep(doc, target, v as AnyObj);
    } else {
      doc.set(target, v);
    }
  }
};

/* ────────────────────────────────────────────────────────────────────────────
   Public queries
   ──────────────────────────────────────────────────────────────────────────── */

// What a card needs (home, /blog, sidebar)
const CARD_SELECT =
  "category title slug summary cardImage coverAlt publishedAt readTimeMinutes placement author.name";

// Only published articles whose date has arrived
const publicFilter = () => ({
  status: "published" as const,
  publishedAt: { $lte: new Date() },
});

const cards = (filter: AnyObj) =>
  Insight.find(filter).select(CARD_SELECT).populate("category", "name slug");

const findByIdOrSlug = (value: string, onlyPublic: boolean) => {
  const base = mongoose.isValidObjectId(value)
    ? { _id: value }
    : { $or: [{ "slug.en": value }, { "slug.ar": value }] };
  return Insight.findOne(onlyPublic ? { ...base, ...publicFilter() } : base);
};

/* ────────────────────────────────────────────────────────────────────────────
   Site content  (every fixed word on the insights pages)
   ──────────────────────────────────────────────────────────────────────────── */

// GET /insights/content   (public) – null until the admin saves it the first time
export const getContent = async (_req: Request, res: Response) => {
  try {
    ok(res, await InsightsContent.findOne());
  } catch (error) {
    fail(res, error);
  }
};

// PATCH /insights/content   (admin)
// Send only the sections you changed. The very first save needs all sections.
export const updateContent = async (req: Request, res: Response) => {
  const uploader = createUploader(getFiles(req));
  try {
    const existing = await InsightsContent.findOne();

    const parsed = (
      existing ? updateInsightsContentSchema : createInsightsContentSchema
    ).safeParse(normalizeBody(req.body));
    if (!parsed.success) return bad(res, zodMessage(parsed.error));

    const doc = existing ?? new InsightsContent();
    const toDelete: ToDelete[] = [];

    for (const [section, value] of Object.entries(parsed.data as AnyObj)) {
      if (value && typeof value === "object") {
        applyDeep(doc, section, value as AnyObj);
      }
    }
    await applySlots(doc, CONTENT_SLOTS, uploader, toDelete);

    await doc.save();
    await destroyAll(toDelete); // only after the save succeeded
    ok(res, doc);
  } catch (error) {
    await uploader.rollback();
    fail(res, error);
  }
};

/* ────────────────────────────────────────────────────────────────────────────
   Categories
   ──────────────────────────────────────────────────────────────────────────── */

// GET /insights/categories   (public) – active categories only
export const getCategories = async (_req: Request, res: Response) => {
  try {
    ok(res, await InsightCategory.find({ active: true }).sort({ order: 1 }));
  } catch (error) {
    fail(res, error);
  }
};

// GET /insights/admin/categories   (admin) – all categories
export const getAdminCategories = async (_req: Request, res: Response) => {
  try {
    ok(res, await InsightCategory.find().sort({ order: 1 }));
  } catch (error) {
    fail(res, error);
  }
};

const categorySlugs = async (
  input: { en?: string; ar?: string } | undefined,
  name: { en: string; ar: string },
  existing?: { en?: string; ar?: string },
  excludeId?: string,
) => {
  const result = { en: "", ar: "" };
  for (const lang of LANGS) {
    const wanted = input?.[lang]?.trim() || existing?.[lang] || name[lang];
    result[lang] =
      wanted === existing?.[lang]
        ? wanted
        : await freeSlug(wanted, name[lang], (candidate) =>
            InsightCategory.exists({
              [`slug.${lang}`]: candidate,
              ...(excludeId ? { _id: { $ne: excludeId } } : {}),
            }).then(Boolean),
          );
  }
  return result;
};

// POST /insights/categories   (admin)
export const createCategory = async (req: Request, res: Response) => {
  try {
    const parsed = createCategorySchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) return bad(res, zodMessage(parsed.error));

    const { name, slug, order, active } = parsed.data;
    const category = await InsightCategory.create({
      name,
      slug: await categorySlugs(slug, name),
      order: order ?? (await InsightCategory.countDocuments()),
      active: active ?? true,
    });
    ok(res, category, 201);
  } catch (error) {
    fail(res, error);
  }
};

// PATCH /insights/categories/:id   (admin)
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) return bad(res, "Invalid category ID");

    const parsed = updateCategorySchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) return bad(res, zodMessage(parsed.error));

    const category = await InsightCategory.findById(id);
    if (!category) return bad(res, "Category not found", 404);

    const { name, slug, order, active } = parsed.data;
    if (name) category.set("name", name);
    if (order !== undefined) category.set("order", order);
    if (active !== undefined) category.set("active", active);
    if (name || slug) {
      category.set(
        "slug",
        await categorySlugs(slug, name ?? category.name, category.slug, id),
      );
    }

    await category.save();
    ok(res, category);
  } catch (error) {
    fail(res, error);
  }
};

// DELETE /insights/categories/:id   (admin)
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) return bad(res, "Invalid category ID");

    if (await Insight.exists({ category: id })) {
      return bad(
        res,
        "This category still has articles. Move or delete them first.",
        409,
      );
    }

    const category = await InsightCategory.findByIdAndDelete(id);
    if (!category) return bad(res, "Category not found", 404);

    res
      .status(200)
      .json({ status: "success", message: "Category deleted successfully" });
  } catch (error) {
    fail(res, error);
  }
};

/* ────────────────────────────────────────────────────────────────────────────
   Public: home, highlights, list, detail
   ──────────────────────────────────────────────────────────────────────────── */

// GET /insights/home   (public) – featured picture card + numbered list
export const getHome = async (_req: Request, res: Response) => {
  try {
    const content = await InsightsContent.findOne()
      .select("home.listCount")
      .lean();
    const listCount = content?.home?.listCount ?? 3;

    let pool = await cards({ ...publicFilter(), "placement.showOnHome": true })
      .sort({ "placement.homeOrder": 1, publishedAt: -1 })
      .lean();

    // nothing selected yet: show the latest articles
    if (!pool.length) {
      pool = await cards(publicFilter())
        .sort({ publishedAt: -1 })
        .limit(listCount + 1)
        .lean();
    }

    const featured =
      pool.find((p) => p.placement?.homeFeatured) ?? pool[0] ?? null;
    const list = pool
      .filter((p) => String(p._id) !== String(featured?._id))
      .slice(0, listCount);

    ok(res, { featured, list });
  } catch (error) {
    fail(res, error);
  }
};

// GET /insights/highlights   (public) – the bento grid on /blog
export const getHighlights = async (_req: Request, res: Response) => {
  try {
    let featured = await cards({
      ...publicFilter(),
      "placement.slot": "featured",
    })
      .sort({ publishedAt: -1 })
      .lean()
      .then((rows) => rows[0] ?? null);

    let small = await cards({ ...publicFilter(), "placement.slot": "small" })
      .sort({ "placement.slotOrder": 1, publishedAt: -1 })
      .limit(MAX_SMALL_CARDS)
      .lean();

    // nothing selected yet: use the latest articles
    if (!featured && !small.length) {
      const latest = await cards(publicFilter())
        .sort({ publishedAt: -1 })
        .limit(1 + MAX_SMALL_CARDS)
        .lean();
      featured = latest[0] ?? null;
      small = latest.slice(1);
    }

    ok(res, { featured, small });
  } catch (error) {
    fail(res, error);
  }
};

// GET /insights?page=1&limit=6&category=<id|slug>   (public) – "All insights" grid
export const getInsights = async (req: Request, res: Response) => {
  try {
    const query = listQuerySchema.safeParse(req.query);
    if (!query.success) return bad(res, zodMessage(query.error));

    const content = await InsightsContent.findOne()
      .select("listing.allPosts.pageSize")
      .lean();
    const limit = query.data.limit ?? content?.listing?.allPosts?.pageSize ?? 6;
    const { page, category } = query.data;

    const filter: AnyObj = publicFilter();

    if (category) {
      const found = mongoose.isValidObjectId(category)
        ? await InsightCategory.findById(category).select("_id")
        : await InsightCategory.findOne({
            $or: [{ "slug.en": category }, { "slug.ar": category }],
          }).select("_id");

      // unknown category: an empty page, not an error
      if (!found) {
        return ok(res, { items: [], page, limit, total: 0, totalPages: 0 });
      }
      filter.category = found._id;
    }

    const [items, total] = await Promise.all([
      cards(filter)
        .sort({ publishedAt: -1, order: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Insight.countDocuments(filter),
    ]);

    ok(res, {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    fail(res, error);
  }
};

// GET /insights/:idOrSlug   (public) – the article page and its "Other blogs" sidebar
export const getInsight = async (req: Request, res: Response) => {
  try {
    const insight = await findByIdOrSlug(
      String(req.params.idOrSlug),
      true,
    ).populate("category", "name slug");
    if (!insight) return bad(res, "Article not found", 404);

    const content = await InsightsContent.findOne()
      .select("detail.sidebarCount")
      .lean();
    const count = content?.detail?.sidebarCount ?? 4;

    // chosen articles first (in the chosen order); otherwise the latest others
    const chosen = (insight.relatedInsights ?? []).map(String);
    let related = chosen.length
      ? await cards({ ...publicFilter(), _id: { $in: chosen } }).lean()
      : [];

    if (chosen.length) {
      related.sort(
        (a, b) => chosen.indexOf(String(a._id)) - chosen.indexOf(String(b._id)),
      );
    } else {
      related = await cards({ ...publicFilter(), _id: { $ne: insight._id } })
        .sort({ publishedAt: -1 })
        .limit(count)
        .lean();
    }

    ok(res, { ...insight.toObject(), related: related.slice(0, count) });
  } catch (error) {
    fail(res, error);
  }
};

/* ────────────────────────────────────────────────────────────────────────────
   Admin: list, read, create, update, delete
   ──────────────────────────────────────────────────────────────────────────── */

// GET /insights/admin/list?status=draft|published   (admin)
export const getAdminInsights = async (req: Request, res: Response) => {
  try {
    const status = String(req.query.status ?? "");
    const filter: AnyObj =
      status === "draft" || status === "published" ? { status } : {};
    ok(
      res,
      await Insight.find(filter)
        .populate("category", "name slug")
        .sort({ publishedAt: -1, order: 1 }),
    );
  } catch (error) {
    fail(res, error);
  }
};

// GET /insights/admin/:id   (admin)
export const getAdminInsightById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) return bad(res, "Invalid article ID");
    const insight = await Insight.findById(id);
    if (!insight) return bad(res, "Article not found", 404);
    ok(res, insight);
  } catch (error) {
    fail(res, error);
  }
};

// Builds a free slug for each language
const insightSlugs = async (
  input: { en?: string; ar?: string } | undefined,
  title: { en: string; ar: string },
  existing?: { en?: string; ar?: string },
  excludeId?: string,
) => {
  const result = { en: "", ar: "" };
  for (const lang of LANGS) {
    const wanted = input?.[lang]?.trim() || existing?.[lang] || title[lang];
    result[lang] =
      wanted === existing?.[lang]
        ? wanted // unchanged
        : await freeSlug(wanted, title[lang], (candidate) =>
            Insight.exists({
              [`slug.${lang}`]: candidate,
              ...(excludeId ? { _id: { $ne: excludeId } } : {}),
            }).then(Boolean),
          );
  }
  return result;
};

// Only two small dark cards fit on /blog
const checkSmallLimit = async (doc: InstanceType<typeof Insight>) => {
  if (doc.placement?.slot !== "small") return;
  const others = await Insight.countDocuments({
    _id: { $ne: doc._id },
    "placement.slot": "small",
  });
  if (others >= MAX_SMALL_CARDS) {
    throw new HttpError(
      `Only ${MAX_SMALL_CARDS} articles can be small cards. Change another article first.`,
      409,
    );
  }
};

// One featured article on /blog and one on the home page: the newest choice wins
const releaseFeatured = async (doc: InstanceType<typeof Insight>) => {
  if (doc.placement?.slot === "featured") {
    await Insight.updateMany(
      { _id: { $ne: doc._id }, "placement.slot": "featured" },
      { $set: { "placement.slot": "none" } },
    );
  }
  if (doc.placement?.homeFeatured) {
    await Insight.updateMany(
      { _id: { $ne: doc._id }, "placement.homeFeatured": true },
      { $set: { "placement.homeFeatured": false } },
    );
  }
};

// POST /insights   (admin)
export const createInsight = async (req: Request, res: Response) => {
  const uploader = createUploader(getFiles(req));
  try {
    const parsed = createInsightSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) return bad(res, zodMessage(parsed.error));

    const { slug, publishedAt, ...rest } = parsed.data;

    if (!(await InsightCategory.exists({ _id: rest.category }))) {
      return bad(res, "Category not found");
    }

    const insight = new Insight({
      ...rest,
      slug: await insightSlugs(slug, rest.title),
      publishedAt: publishedAt ?? new Date(),
    });

    await checkSmallLimit(insight);
    await applySlots(insight, INSIGHT_SLOTS_MEDIA, uploader, []);
    await insight.save();
    await releaseFeatured(insight);

    ok(res, insight, 201);
  } catch (error) {
    await uploader.rollback();
    fail(res, error);
  }
};

// PATCH /insights/:id   (admin)
export const updateInsight = async (req: Request, res: Response) => {
  const uploader = createUploader(getFiles(req));
  try {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) return bad(res, "Invalid article ID");

    const parsed = updateInsightSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) return bad(res, zodMessage(parsed.error));

    const insight = await Insight.findById(id);
    if (!insight) return bad(res, "Article not found", 404);

    const toDelete: ToDelete[] = [];
    const { slug, body, author, seo, relatedInsights, category, ...rest } =
      parsed.data;

    if (category) {
      if (!(await InsightCategory.exists({ _id: category }))) {
        return bad(res, "Category not found");
      }
      insight.set("category", category);
    }

    // plain values and sections that are replaced as a whole
    for (const [key, value] of Object.entries(rest)) {
      if (value !== undefined) insight.set(key, value);
    }

    if (body) insight.set("body", body);
    if (relatedInsights) {
      insight.set(
        "relatedInsights",
        relatedInsights.filter((rid) => rid !== id),
      );
    }

    // sections that also hold an image: only touch their text keys
    if (author) applyDeep(insight, "author", author);
    if (seo) applyDeep(insight, "seo", seo);

    if (slug || rest.title) {
      insight.set(
        "slug",
        await insightSlugs(slug, rest.title ?? insight.title, insight.slug, id),
      );
    }

    await checkSmallLimit(insight);
    await applySlots(insight, INSIGHT_SLOTS_MEDIA, uploader, toDelete);

    await insight.save();
    await releaseFeatured(insight);
    await destroyAll(toDelete); // only after the save succeeded

    ok(res, insight);
  } catch (error) {
    await uploader.rollback();
    fail(res, error);
  }
};

// DELETE /insights/:id   (admin)
export const deleteInsight = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) return bad(res, "Invalid article ID");

    const insight = await Insight.findByIdAndDelete(id);
    if (!insight) return bad(res, "Article not found", 404);

    // other articles must not keep pointing at the deleted one
    await Insight.updateMany(
      { relatedInsights: insight._id },
      { $pull: { relatedInsights: insight._id } },
    );

    await destroyAll(collectMedia(insight.toObject()));

    res
      .status(200)
      .json({ status: "success", message: "Article deleted successfully" });
  } catch (error) {
    fail(res, error);
  }
};
