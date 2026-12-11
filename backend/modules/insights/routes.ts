import { Router } from "express";
import { upload } from "../../middlewares/upload";
import {
  CONTENT_FILE_FIELDS,
  createCategory,
  createInsight,
  deleteCategory,
  deleteInsight,
  getAdminCategories,
  getAdminInsightById,
  getAdminInsights,
  getCategories,
  getContent,
  getHighlights,
  getHome,
  getInsight,
  getInsights,
  updateCategory,
  updateContent,
  updateInsight,
} from "./controller";

const router = Router();

// Order matters: fixed paths (content, categories, home, highlights, admin) must stay
// above "/:idOrSlug" and "/:id", otherwise they would be read as an article id.

// ── site content: banners, headings, labels ──
router.get("/content", getContent); // public
router.patch("/content", upload.fields(CONTENT_FILE_FIELDS), updateContent);

// ── categories ──
router.get("/categories", getCategories); // public
router.post("/categories", upload.none(), createCategory);
router.patch("/categories/:id", upload.none(), updateCategory);
router.delete("/categories/:id", deleteCategory);

// ── public pages ──
router.get("/home", getHome); // home page section
router.get("/highlights", getHighlights); // /blog bento grid

// ── admin reads (add /^\/insights\/admin(\/|$)/ to ADMIN_ONLY_READS in middlewares/auth.ts) ──
router.get("/admin/categories", getAdminCategories);
router.get("/admin/list", getAdminInsights);
router.get("/admin/:id", getAdminInsightById);

// ── articles ──
router.get("/", getInsights); // public, paged: ?page=1&limit=6&category=<id|slug>
router.get("/:idOrSlug", getInsight); // public (id or slug)

// upload.any(): file field names are dynamic, e.g.
//   cardImageEn, cardImageAr, coverImageEn, coverImageAr, authorAvatarEn, seoImageAr
router.post("/", upload.any(), createInsight);
router.patch("/:id", upload.any(), updateInsight);
router.delete("/:id", deleteInsight);

export const insightRouter = router;
