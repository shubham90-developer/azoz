import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import { getAppointmentBanner, updateAppointmentBanner } from "./controller";

const router = Router();
// JSON or multipart/form-data: data (JSON string) and optional image file.
router.get("/", getAppointmentBanner);
router.patch("/", requireAdmin, upload.single("image"), updateAppointmentBanner);

// Mount at /appointment-banner in backend/routes/index.ts (base: /v1/api).
export const appointmentBannerRouter = router;
