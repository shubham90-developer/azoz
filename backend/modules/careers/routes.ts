import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import { getCareer, updateCareer, getAdminCareer, getCareerById, getAdminCareerById, createCareer, deleteCareer, seedCareer } from "./controller";

const router = Router();
// JSON or multipart/form-data: data (JSON string) and optional image file.
router.get("/", getCareer);
router.get("/admin", requireAdmin, getAdminCareer);
router.get("/admin/:id", requireAdmin, getAdminCareerById);
router.post("/seed-defaults", requireAdmin, seedCareer);
router.get("/:id", getCareerById);
router.post("/", requireAdmin, upload.single("image"), createCareer);
router.patch("/:id", requireAdmin, upload.single("image"), updateCareer);
router.delete("/:id", requireAdmin, deleteCareer);

// Mount at /careers in backend/routes/index.ts (base: /v1/api).
export const careersRouter = router;
