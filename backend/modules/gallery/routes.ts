import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import { getGalleryItem, updateGalleryItem, getAdminGalleryItem, getGalleryItemById, getAdminGalleryItemById, createGalleryItem, deleteGalleryItem, seedGalleryItem } from "./controller";

const router = Router();
// JSON or multipart/form-data: data (JSON string) and optional image file.
router.get("/", getGalleryItem);
router.get("/admin", requireAdmin, getAdminGalleryItem);
router.get("/admin/:id", requireAdmin, getAdminGalleryItemById);
router.post("/seed-defaults", requireAdmin, seedGalleryItem);
router.get("/:id", getGalleryItemById);
router.post("/", requireAdmin, upload.single("image"), createGalleryItem);
router.patch("/:id", requireAdmin, upload.single("image"), updateGalleryItem);
router.delete("/:id", requireAdmin, deleteGalleryItem);

// Mount at /gallery in backend/routes/index.ts (base: /v1/api).
export const galleryRouter = router;
