import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import { getIndustry, updateIndustry, getAdminIndustry, getIndustryById, getAdminIndustryById, createIndustry, deleteIndustry, seedIndustry } from "./controller";

const router = Router();
// JSON or multipart/form-data: data (JSON string) and optional image file.
router.get("/", getIndustry);
router.get("/admin", requireAdmin, getAdminIndustry);
router.get("/admin/:id", requireAdmin, getAdminIndustryById);
router.post("/seed-defaults", requireAdmin, seedIndustry);
router.get("/:id", getIndustryById);
router.post("/", requireAdmin, upload.single("image"), createIndustry);
router.patch("/:id", requireAdmin, upload.single("image"), updateIndustry);
router.delete("/:id", requireAdmin, deleteIndustry);

// Mount at /industries in backend/routes/index.ts (base: /v1/api).
export const industriesRouter = router;
