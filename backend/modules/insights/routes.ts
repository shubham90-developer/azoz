import { Router } from "express";
import {
  getInsightsContent,
  updateInsightsContent,
  getInsightsHome,
  getInsightsHighlights,
  getInsights,
  getInsightById,
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminInsights,
  getAdminInsightById,
  createInsight,
  updateInsight,
  deleteInsight,
} from "./controller";
import { upload } from "../../middlewares/upload";
// If your project mounts `adminGuard` globally in app.ts, you can remove the
// requireAdmin calls below (the guard already protects every write).

const router = Router();

// Fixed field names, see InsightFiles in the frontend store
const insightFiles = upload.fields([
  { name: "cardImageEn", maxCount: 1 },
  { name: "cardImageAr", maxCount: 1 },
  { name: "coverImageEn", maxCount: 1 },
  { name: "coverImageAr", maxCount: 1 },
  { name: "authorAvatarEn", maxCount: 1 },
  { name: "authorAvatarAr", maxCount: 1 },
  { name: "seoImageEn", maxCount: 1 },
  { name: "seoImageAr", maxCount: 1 },
]);

// Fixed field names, see InsightsContentFiles in the frontend store
const contentFiles = upload.fields(
  [
    "listingBannerImage",
    "promoImage",
    "listingSeoImage",
    "detailBannerImage",
    "sidebarCtaImage",
  ].flatMap((name) => [
    { name: `${name}En`, maxCount: 1 },
    { name: `${name}Ar`, maxCount: 1 },
  ]),
);

router.get("/content", getInsightsContent);
router.get("/home", getInsightsHome);
router.get("/highlights", getInsightsHighlights);
router.get("/categories", getCategories);

/* ---------- admin reads ---------- */
router.get("/admin/categories", getAdminCategories);
router.get("/admin/list", getAdminInsights);
router.get("/admin/:id", getAdminInsightById);

/* ---------- public reads (dynamic) ---------- */
router.get("/", getInsights);
router.get("/:id", getInsightById);

/* ---------- admin writes ---------- */
router.patch("/content", contentFiles, updateInsightsContent);

router.post("/categories", createCategory);
router.patch("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

router.post("/", insightFiles, createInsight);
router.patch("/:id", insightFiles, updateInsight);
router.delete("/:id", deleteInsight);

export const insightRouter = router;
