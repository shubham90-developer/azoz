import { Router } from "express";
import { getCounter, updateCounter } from "./controller";
import { upload } from "../../middlewares/upload";

const router = Router();

router.get("/", getCounter); // public

// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch(
  "/",
  upload.fields([
    { name: "imageEn", maxCount: 1 },
    { name: "imageAr", maxCount: 1 },
  ]),
  updateCounter,
);

export const counterRouter = router;
