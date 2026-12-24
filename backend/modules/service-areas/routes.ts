import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import { getServiceArea, updateServiceArea, getAdminServiceArea, getServiceAreaById, getAdminServiceAreaById, createServiceArea, deleteServiceArea, seedServiceArea } from "./controller";

const router = Router();
// JSON or multipart/form-data: data (JSON string) and optional image file.
router.get("/", getServiceArea);
router.get("/admin", requireAdmin, getAdminServiceArea);
router.get("/admin/:id", requireAdmin, getAdminServiceAreaById);
router.post("/seed-defaults", requireAdmin, seedServiceArea);
router.get("/:id", getServiceAreaById);
router.post("/", requireAdmin, upload.single("image"), createServiceArea);
router.patch("/:id", requireAdmin, upload.single("image"), updateServiceArea);
router.delete("/:id", requireAdmin, deleteServiceArea);

// Mount at /service-areas in backend/routes/index.ts (base: /v1/api).
export const serviceAreasRouter = router;
