import { Router } from "express";
import { getHomeFaq, updateHomeFaq } from "./controller";
import { upload } from "../../middlewares/upload";

const router = Router();

router.get("/", getHomeFaq); // public

// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch(
  "/",
  upload.fields([
    { name: "posterEn", maxCount: 1 },
    { name: "posterAr", maxCount: 1 },
  ]),
  updateHomeFaq,
);

export const homeFaqRouter = router;
