import { Request, Response } from "express";
import mongoose from "mongoose";
import { Insight, InsightCategory, InsightsContent } from "./model";
import {
  createCategorySchema,
  updateCategorySchema,
  createInsightSchema,
  updateInsightSchema,
  updateContentSchema,
  listQuerySchema,
  adminListQuerySchema,
} from "./validation";
import {
  MAX_SMALL_CARDS,
  type ILocalizedString,
  type IMedia,
  type Lang,
} from "./interface";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";

const LANGS = ["en", "ar"] as const;
const FOLDER = "audit-website/insights/images";
const CONTENT_SINGLETON = "insights-content";

// Fields returned for tiles (home, /blog grid, highlights, sidebar)
const CARD_FIELDS =
  "category title slug summary cardImage coverAlt publishedAt readTimeMinutes placement";
const CATEGORY_REF_FIELDS = "name slug";

// Image slots. Multer field names are <field>En and <field>Ar (e.g. cardImageEn).
type MediaSlot = { path: string; field: string };

const ARTICLE_MEDIA: MediaSlot[] = [
  { path: "cardImage", field: "cardImage" },
  { path: "coverImage", field: "coverImage" },
  { path: "author.avatar", field: "authorAvatar" },
  { path: "seo.ogImage", field: "seoImage" },
];

const CONTENT_MEDIA: MediaSlot[] = [
  { path: "listing.banner.image", field: "listingBannerImage" },
  { path: "listing.promo.image", field: "promoImage" },
  { path: "listing.seo.ogImage", field: "listingSeoImage" },
  { path: "detail.banner.image", field: "detailBannerImage" },
  { path: "detail.sidebarCta.image", field: "sidebarCtaImage" },
];

const CONTENT_SECTIONS = ["home", "listing", "detail", "labels"] as const;

const suffix = (lang: Lang) => (lang === "en" ? "En" : "Ar");

/* ---------- small helpers ---------- */

const zodMessage = (error: any) =>
  error.issues.map((i: any) => `${i.path.join(".")}: ${i.message}`).join(", ");

const badRequest = (res: Response, message: string) => {
  res.status(400).json({ status: "error", message });
};

const notFound = (res: Response, message: string) => {
  res.status(404).json({ status: "error", message });
};

const conflict = (res: Response, message: string) => {
  res.status(409).json({ status: "error", message });
};

const handleError = (res: Response, error: any) => {
  if (error?.code === 11000) {
    conflict(res, "This item already exists");
    return;
  }
  res.status(500).json({ status: "error", message: error.message });
};

const checkId = (id: string, res: Response, what = "id") => {
  if (mongoose.isValidObjectId(id)) return true;
  badRequest(res, `Invalid ${what}`);
  return false;
};

// Multipart bodies send nested objects as JSON strings. Parse them back
// so the Zod schemas receive the structure they expect.
const normalizeBody = (body: Record<string, any>) => {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(body ?? {})) {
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

const toPlain = (doc: unknown) => {
  const plain = JSON.parse(JSON.stringify(doc));
  const strip = (p: any) => {
    if (p) {
      delete p.__v;
      delete p.singleton;
    }
  };
  if (Array.isArray(plain)) plain.forEach(strip);
  else strip(plain);
  return plain;
};

// "Hello World!" -> "hello-world". Keeps Arabic letters, so Arabic titles
// get a readable Arabic slug.
const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\u0640/g, "") // tatweel
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

// Slug for each language: what was typed, else the saved one, else made from the title.
const resolveSlug = (
  typed: Partial<ILocalizedString> | undefined,
  title: ILocalizedString,
  current?: Partial<ILocalizedString>,
): ILocalizedString => {
  const out = { en: "", ar: "" };
  for (const lang of LANGS) {
    out[lang] =
      slugify(typed?.[lang] ?? "") ||
      current?.[lang] ||
      slugify(title[lang] ?? "");
  }
  return out;
};

const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

// About 200 words per minute, using the longer language
const estimateReadTime = (body: {
  lead: ILocalizedString;
  paragraphs: ILocalizedString[];
}) => {
  const words = LANGS.map(
    (lang) =>
      wordCount(body.lead[lang]) +
      body.paragraphs.reduce((sum, p) => sum + wordCount(p[lang]), 0),
  );
  return Math.min(120, Math.max(1, Math.ceil(Math.max(...words) / 200)));
};

/* ---------- media helpers ---------- */

const getFiles = (req: Request): Record<string, Express.Multer.File[]> =>
  req.files && !Array.isArray(req.files) ? req.files : {};

const plainMedia = (items: any[] = []): IMedia[] =>
  items.map((m) => ({ url: m.url, publicId: m.publicId ?? "" }));

const ids = (items: IMedia[]) => items.map((m) => m.publicId).filter(Boolean);

const removeFromCloudinary = (publicIds: string[]) =>
  Promise.allSettled(publicIds.map((id) => deleteFromCloudinary(id, "image")));

// Finds every publicId inside a document (used when deleting an article)
const collectPublicIds = (value: any, out: string[] = []): string[] => {
  if (Array.isArray(value)) {
    value.forEach((v) => collectPublicIds(v, out));
  } else if (value && typeof value === "object") {
    if (typeof value.publicId === "string" && value.publicId) {
      out.push(value.publicId);
    }
    Object.values(value).forEach((v) => collectPublicIds(v, out));
  }
  return out;
};

// Uploads the image sent under `fieldName`. `uploaded` remembers what was
// stored so it can be removed again if the request fails later.
const uploadField = async (
  files: Record<string, Express.Multer.File[]>,
  fieldName: string,
  uploaded: string[],
): Promise<IMedia[]> => {
  const file = files[fieldName]?.[0];
  if (!file || !file.mimetype.startsWith("image/")) return [];

  const result = await uploadBuffer(file.buffer, FOLDER, "image");
  uploaded.push(result.publicId);
  return [{ url: result.url, publicId: result.publicId }];
};

// - a new file for a slot replaces that slot's image
// - publicIds in `removePublicIds` are removed from the slot
// Old files are only queued in `toDelete`; delete them after the document is saved.
const syncMedia = async (
  doc: any,
  slots: MediaSlot[],
  files: Record<string, Express.Multer.File[]>,
  removePublicIds: string[],
  uploaded: string[],
  toDelete: string[],
) => {
  for (const slot of slots) {
    for (const lang of LANGS) {
      const path = `${slot.path}.${lang}`;
      const current = plainMedia(doc.get(path));

      toDelete.push(
        ...ids(current.filter((m) => removePublicIds.includes(m.publicId))),
      );
      let next = current.filter((m) => !removePublicIds.includes(m.publicId));

      const added = await uploadField(
        files,
        `${slot.field}${suffix(lang)}`,
        uploaded,
      );
      if (added.length) {
        toDelete.push(...ids(next));
        next = added;
      }
      doc.set(path, next);
    }
  }
};

// Sets each value leaf by leaf, so setting `author` or `seo` never wipes the
// images stored inside them. { en, ar } pairs and arrays are leaves.
const isLeaf = (v: any) =>
  v === null ||
  typeof v !== "object" ||
  Array.isArray(v) ||
  v instanceof Date ||
  (Object.keys(v).length === 2 && "en" in v && "ar" in v);

const setDeep = (doc: any, path: string, value: any) => {
  if (isLeaf(value)) {
    doc.set(path, value);
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    setDeep(doc, path ? `${path}.${key}` : key, child);
  }
};

/* ---------- queries ---------- */

// Visitors only see published articles whose date has arrived
// (a future publishedAt = scheduled).
const publicFilter = (): Record<string, any> => ({
  status: "published",
  publishedAt: { $lte: new Date() },
});

const cardQuery = (filter: Record<string, any>) =>
  Insight.find(filter)
    .select(CARD_FIELDS)
    .populate("category", CATEGORY_REF_FIELDS);

const getContentDoc = () =>
  InsightsContent.findOne({ singleton: CONTENT_SINGLETON });

// Checks that rules for the slots hold before saving.
// Returns an error message, or null when the placement is fine.
const placementError = async (
  placement: { slot?: string } | undefined,
  selfId?: string,
) => {
  if (placement?.slot !== "small") return null;

  const filter: Record<string, any> = { "placement.slot": "small" };
  if (selfId) filter._id = { $ne: selfId };

  if ((await Insight.countDocuments(filter)) >= MAX_SMALL_CARDS) {
    return `Only ${MAX_SMALL_CARDS} articles can use the "small" slot. Move another article out of it first.`;
  }
  return null;
};

// Only one article can hold the "featured" slot and the home "featured" tile.
// The previous holder is moved out of the way.
const releaseSingleSlots = async (insight: any) => {
  if (insight.placement?.slot === "featured") {
    await Insight.updateMany(
      { _id: { $ne: insight._id }, "placement.slot": "featured" },
      { $set: { "placement.slot": "none" } },
    );
  }
  if (insight.placement?.homeFeatured) {
    await Insight.updateMany(
      { _id: { $ne: insight._id }, "placement.homeFeatured": true },
      { $set: { "placement.homeFeatured": false } },
    );
  }
};

// Keeps only related ids that exist, without duplicates or the article itself
const cleanRelated = async (related: string[], selfId?: string) => {
  const unique = [...new Set(related)].filter((id) => id !== selfId);
  if (!unique.length) return [];
  const found = await Insight.find({ _id: { $in: unique } }).select("_id");
  const existing = new Set(found.map((d) => String(d._id)));
  return unique.filter((id) => existing.has(id));
};

/* ================================================================== */
/*  Site content (banners, headings, labels)                           */
/* ================================================================== */

// GET /insights/content   (null until it has been saved once)
export const getInsightsContent = async (_req: Request, res: Response) => {
  try {
    const content = await getContentDoc();
    res
      .status(200)
      .json({ status: "success", data: content ? toPlain(content) : null });
  } catch (error: any) {
    handleError(res, error);
  }
};

// PATCH /insights/content  (multipart/form-data)
// Text: home, listing, detail, labels (JSON strings). The first save needs all four;
// after that any of them can be sent on its own.
// Files: listingBannerImageEn/Ar, promoImageEn/Ar, listingSeoImageEn/Ar,
//        detailBannerImageEn/Ar, sidebarCtaImageEn/Ar
export const updateInsightsContent = async (req: Request, res: Response) => {
  const uploaded: string[] = [];
  try {
    const parsed = updateContentSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) return badRequest(res, zodMessage(parsed.error));

    const { removePublicIds, ...sections } = parsed.data;

    let content = await getContentDoc();
    if (!content) {
      const missing = CONTENT_SECTIONS.filter((s) => !sections[s]);
      if (missing.length) {
        return badRequest(
          res,
          `The first save needs all four sections. Missing: ${missing.join(", ")}`,
        );
      }
      content = new InsightsContent({ singleton: CONTENT_SINGLETON });
    }

    for (const section of CONTENT_SECTIONS) {
      if (sections[section]) setDeep(content, section, sections[section]);
    }

    const toDelete: string[] = [];
    await syncMedia(
      content,
      CONTENT_MEDIA,
      getFiles(req),
      removePublicIds,
      uploaded,
      toDelete,
    );

    await content.save();
    await removeFromCloudinary(toDelete);

    res.status(200).json({ status: "success", data: toPlain(content) });
  } catch (error: any) {
    await removeFromCloudinary(uploaded); // don't leave orphaned files behind
    handleError(res, error);
  }
};

/* ================================================================== */
/*  Public: home, highlights, list, detail, categories                 */
/* ================================================================== */

// GET /insights/home
// { featured, list } for the home page section. Uses the "show on home" settings.
export const getInsightsHome = async (_req: Request, res: Response) => {
  try {
    const content = await getContentDoc();
    const listCount = content?.home?.listCount ?? 3;

    const base = { ...publicFilter(), "placement.showOnHome": true };

    const featured = await cardQuery({
      ...base,
      "placement.homeFeatured": true,
    }).sort({ "placement.homeOrder": 1, publishedAt: -1 });
    const first = featured[0] ?? null;

    const list = await cardQuery({
      ...base,
      ...(first ? { _id: { $ne: first._id } } : {}),
      "placement.homeFeatured": false,
    })
      .sort({ "placement.homeOrder": 1, publishedAt: -1 })
      .limit(listCount);

    res.status(200).json({
      status: "success",
      data: { featured: first ? toPlain(first) : null, list: toPlain(list) },
    });
  } catch (error: any) {
    handleError(res, error);
  }
};

// GET /insights/highlights
// { featured, small } for the bento block at the top of /blog.
export const getInsightsHighlights = async (_req: Request, res: Response) => {
  try {
    const base = publicFilter();
    const order = { "placement.slotOrder": 1, publishedAt: -1 } as const;

    const featured = await cardQuery({
      ...base,
      "placement.slot": "featured",
    })
      .sort(order)
      .limit(1);

    const small = await cardQuery({ ...base, "placement.slot": "small" })
      .sort(order)
      .limit(MAX_SMALL_CARDS);

    res.status(200).json({
      status: "success",
      data: {
        featured: featured[0] ? toPlain(featured[0]) : null,
        small: toPlain(small),
      },
    });
  } catch (error: any) {
    handleError(res, error);
  }
};

// GET /insights?page=1&limit=6&category=<id or slug>
// Paged "All insights" list.
export const getInsights = async (req: Request, res: Response) => {
  try {
    const parsed = listQuerySchema.safeParse(req.query);
    if (!parsed.success) return badRequest(res, zodMessage(parsed.error));
    const { page, category } = parsed.data;

    const content = await getContentDoc();
    const limit =
      parsed.data.limit ?? content?.listing?.allPosts?.pageSize ?? 6;

    const filter = publicFilter();
    if (category) {
      if (mongoose.isValidObjectId(category)) {
        filter.category = category;
      } else {
        const found = await InsightCategory.findOne({
          $or: [{ "slug.en": category }, { "slug.ar": category }],
        }).select("_id");
        // unknown category = nothing to show
        filter.category = found ? found._id : null;
      }
    }

    const [total, items] = await Promise.all([
      Insight.countDocuments(filter),
      cardQuery(filter)
        .sort({ order: 1, publishedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    res.status(200).json({
      status: "success",
      data: {
        items: toPlain(items),
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error: any) {
    handleError(res, error);
  }
};

// GET /insights/:id
// Full article plus `related` (the sidebar). Related articles chosen in the admin
// come first; the rest of the sidebar is filled with the newest articles.
export const getInsightById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!checkId(id, res, "article id")) return;

    const insight = await Insight.findOne({
      _id: id,
      ...publicFilter(),
    }).populate("category", CATEGORY_REF_FIELDS);

    if (!insight) return notFound(res, "Article not found");

    const content = await getContentDoc();
    const sidebarCount = content?.detail?.sidebarCount ?? 4;

    const chosenIds = (insight.relatedInsights ?? []).map(String);
    let related: any[] = [];

    if (chosenIds.length) {
      related = await cardQuery({
        _id: { $in: chosenIds },
        ...publicFilter(),
      });
      // keep the order chosen in the admin
      related.sort(
        (a, b) =>
          chosenIds.indexOf(String(a._id)) - chosenIds.indexOf(String(b._id)),
      );
      related = related.slice(0, sidebarCount);
    }

    if (related.length < sidebarCount) {
      const skip = [id, ...related.map((r) => String(r._id))];
      const filler = await cardQuery({
        ...publicFilter(),
        _id: { $nin: skip },
      })
        .sort({ publishedAt: -1 })
        .limit(sidebarCount - related.length);
      related = [...related, ...filler];
    }

    res.status(200).json({
      status: "success",
      data: { ...toPlain(insight), related: toPlain(related) },
    });
  } catch (error: any) {
    handleError(res, error);
  }
};

// GET /insights/categories  (active only)
export const getCategories = async (_req: Request, res: Response) => {
  try {
    const categories = await InsightCategory.find({ active: true }).sort({
      order: 1,
      createdAt: 1,
    });
    res.status(200).json({ status: "success", data: toPlain(categories) });
  } catch (error: any) {
    handleError(res, error);
  }
};

/* ================================================================== */
/*  Admin: categories                                                  */
/* ================================================================== */

// GET /insights/admin/categories  (including inactive ones)
export const getAdminCategories = async (_req: Request, res: Response) => {
  try {
    const categories = await InsightCategory.find().sort({
      order: 1,
      createdAt: 1,
    });
    res.status(200).json({ status: "success", data: toPlain(categories) });
  } catch (error: any) {
    handleError(res, error);
  }
};

// POST /insights/categories  (JSON)
export const createCategory = async (req: Request, res: Response) => {
  try {
    const parsed = createCategorySchema.safeParse(req.body ?? {});
    if (!parsed.success) return badRequest(res, zodMessage(parsed.error));

    const { slug, ...rest } = parsed.data;
    const category = await InsightCategory.create({
      ...rest,
      slug: resolveSlug(slug, parsed.data.name),
    });

    res.status(201).json({ status: "success", data: toPlain(category) });
  } catch (error: any) {
    handleError(res, error);
  }
};

// PATCH /insights/categories/:id  (JSON, send only the fields to change)
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!checkId(id, res, "category id")) return;

    const parsed = updateCategorySchema.safeParse(req.body ?? {});
    if (!parsed.success) return badRequest(res, zodMessage(parsed.error));

    const category = await InsightCategory.findById(id);
    if (!category) return notFound(res, "Category not found");

    const { slug, name, ...rest } = parsed.data;
    category.set(rest);
    if (name) category.set("name", name);
    if (slug || name) {
      category.set(
        "slug",
        resolveSlug(slug, name ?? category.name, category.slug),
      );
    }
    await category.save();

    res.status(200).json({ status: "success", data: toPlain(category) });
  } catch (error: any) {
    handleError(res, error);
  }
};

// DELETE /insights/categories/:id  (409 while the category still has articles)
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!checkId(id, res, "category id")) return;

    if (await Insight.exists({ category: id })) {
      return conflict(
        res,
        "This category still has articles. Move or delete them first.",
      );
    }

    const category = await InsightCategory.findByIdAndDelete(id);
    if (!category) return notFound(res, "Category not found");

    res.status(200).json({ status: "success", message: "Category deleted" });
  } catch (error: any) {
    handleError(res, error);
  }
};

/* ================================================================== */
/*  Admin: articles                                                    */
/* ================================================================== */

// GET /insights/admin/list?status=draft|published  (drafts included)
export const getAdminInsights = async (req: Request, res: Response) => {
  try {
    const parsed = adminListQuerySchema.safeParse(req.query);
    if (!parsed.success) return badRequest(res, zodMessage(parsed.error));

    const filter = parsed.data.status ? { status: parsed.data.status } : {};
    const insights = await Insight.find(filter)
      .populate("category", CATEGORY_REF_FIELDS)
      .sort({ order: 1, publishedAt: -1 });

    res.status(200).json({ status: "success", data: toPlain(insights) });
  } catch (error: any) {
    handleError(res, error);
  }
};

// GET /insights/admin/:id  (both languages, even drafts)
export const getAdminInsightById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!checkId(id, res, "article id")) return;

    const insight = await Insight.findById(id).populate(
      "category",
      CATEGORY_REF_FIELDS,
    );
    if (!insight) return notFound(res, "Article not found");

    res.status(200).json({ status: "success", data: toPlain(insight) });
  } catch (error: any) {
    handleError(res, error);
  }
};

// POST /insights  (multipart/form-data)
// Text: category, title, slug, summary, body, tags, author, coverAlt, publishedAt,
//       readTimeMinutes, status, order, placement, relatedInsights, seo
// Files: cardImageEn/Ar, coverImageEn/Ar, authorAvatarEn/Ar, seoImageEn/Ar
export const createInsight = async (req: Request, res: Response) => {
  const uploaded: string[] = [];
  try {
    const parsed = createInsightSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) return badRequest(res, zodMessage(parsed.error));
    const data = parsed.data;

    if (!(await InsightCategory.exists({ _id: data.category }))) {
      return badRequest(res, "category: Category not found");
    }

    const slotError = await placementError(data.placement);
    if (slotError) return conflict(res, slotError);

    const { slug, relatedInsights, seo, author, ...rest } = data;

    const insight = new Insight({
      ...rest,
      slug: resolveSlug(slug, data.title),
      readTimeMinutes: data.readTimeMinutes ?? estimateReadTime(data.body),
      relatedInsights: await cleanRelated(relatedInsights ?? []),
    });
    if (author) setDeep(insight, "author", author);
    if (seo) setDeep(insight, "seo", seo);

    await syncMedia(insight, ARTICLE_MEDIA, getFiles(req), [], uploaded, []);

    await insight.save();
    await releaseSingleSlots(insight);

    const saved = await insight.populate("category", CATEGORY_REF_FIELDS);
    res.status(201).json({ status: "success", data: toPlain(saved) });
  } catch (error: any) {
    await removeFromCloudinary(uploaded);
    handleError(res, error);
  }
};

// PATCH /insights/:id  (multipart/form-data)
// - text parts that are sent replace the saved ones
// - a new file for an image slot replaces that slot's image
// - removePublicIds deletes existing images
export const updateInsight = async (req: Request, res: Response) => {
  const uploaded: string[] = [];
  try {
    const id = String(req.params.id);
    if (!checkId(id, res, "article id")) return;

    const parsed = updateInsightSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success) return badRequest(res, zodMessage(parsed.error));

    const insight = await Insight.findById(id);
    if (!insight) return notFound(res, "Article not found");

    const { removePublicIds, slug, relatedInsights, ...text } = parsed.data;

    if (text.category) {
      if (!(await InsightCategory.exists({ _id: text.category }))) {
        return badRequest(res, "category: Category not found");
      }
    }

    const slotError = await placementError(text.placement, id);
    if (slotError) return conflict(res, slotError);

    // text, leaf by leaf (keeps the images stored inside author / seo)
    for (const [key, value] of Object.entries(text)) {
      if (value !== undefined) setDeep(insight, key, value);
    }

    if (relatedInsights) {
      insight.set("relatedInsights", await cleanRelated(relatedInsights, id));
    }

    // slug: typed value, else the saved one, else made from the title
    if (slug || text.title || !insight.slug?.en || !insight.slug?.ar) {
      insight.set("slug", resolveSlug(slug, insight.title, insight.slug));
    }

    const toDelete: string[] = [];
    await syncMedia(
      insight,
      ARTICLE_MEDIA,
      getFiles(req),
      removePublicIds,
      uploaded,
      toDelete,
    );

    await insight.save();
    await releaseSingleSlots(insight);
    await removeFromCloudinary(toDelete);

    const saved = await insight.populate("category", CATEGORY_REF_FIELDS);
    res.status(200).json({ status: "success", data: toPlain(saved) });
  } catch (error: any) {
    await removeFromCloudinary(uploaded);
    handleError(res, error);
  }
};

// DELETE /insights/:id  (also deletes its images and removes it from other
// articles' "related" lists)
export const deleteInsight = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!checkId(id, res, "article id")) return;

    const insight = await Insight.findByIdAndDelete(id);
    if (!insight) return notFound(res, "Article not found");

    await Insight.updateMany(
      { relatedInsights: id },
      { $pull: { relatedInsights: id } },
    );
    await removeFromCloudinary(collectPublicIds(toPlain(insight)));

    res.status(200).json({ status: "success", message: "Article deleted" });
  } catch (error: any) {
    handleError(res, error);
  }
};
