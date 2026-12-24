import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import { getWhyChooseUs, updateWhyChooseUs } from "./controller";

const router = Router();
// JSON or multipart/form-data: data (JSON string) and optional image file.
router.get("/", getWhyChooseUs);
router.patch("/", requireAdmin, upload.single("image"), updateWhyChooseUs);

// Mount at /why-choose-us in backend/routes/index.ts (base: /v1/api).
export const whyChooseUsRouter = router;
