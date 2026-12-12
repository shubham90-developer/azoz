import { Router } from "express";
import { upload } from "../../middlewares/upload";
import { mediaKeys } from "./model";
import { getSettings, updateSettings } from "./controller";

const router = Router();

router.get("/", getSettings);
// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch(
  "/",
  upload.fields(mediaKeys.map((name) => ({ name, maxCount: 1 }))),
  updateSettings,
);

export const siteSettingsRouter = router;
