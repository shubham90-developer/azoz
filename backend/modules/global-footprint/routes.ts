import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import { getGlobalFootprint, updateGlobalFootprint, getAdminGlobalFootprint, getGlobalFootprintById, getAdminGlobalFootprintById, createGlobalFootprint, deleteGlobalFootprint, seedGlobalFootprint } from "./controller";

const router = Router();
// JSON or multipart/form-data: data (JSON string) and optional image file.
router.get("/", getGlobalFootprint);
router.get("/admin", requireAdmin, getAdminGlobalFootprint);
router.get("/admin/:id", requireAdmin, getAdminGlobalFootprintById);
router.post("/seed-defaults", requireAdmin, seedGlobalFootprint);
router.get("/:id", getGlobalFootprintById);
router.post("/", requireAdmin, upload.single("image"), createGlobalFootprint);
router.patch("/:id", requireAdmin, upload.single("image"), updateGlobalFootprint);
router.delete("/:id", requireAdmin, deleteGlobalFootprint);

// Mount at /global-footprint in backend/routes/index.ts (base: /v1/api).
export const globalFootprintRouter = router;
