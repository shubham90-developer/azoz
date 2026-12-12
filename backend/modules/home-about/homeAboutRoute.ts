import { Router } from "express";
import { upload } from "../../middlewares/upload";

import {
  getHomeAboutContent,
  updateHomeAboutContent,
} from "./homeAboutController";

import { MAX_MEMBERS } from "./homeAbout.interface";

const router = Router();

// Public: the home page reads the content
router.get("/", getHomeAboutContent);

// Admin only. requireAdmin runs before multer, so unauthenticated requests never upload files.
router.patch(
  "/",

  upload.fields([
    { name: "image0", maxCount: 1 },
    { name: "image1", maxCount: 1 },
    { name: "breadcrumbImage", maxCount: 1 },
    ...Array.from({ length: MAX_MEMBERS }, (_, i) => ({
      name: `memberPhoto${i}`,
      maxCount: 1,
    })),
  ]),
  updateHomeAboutContent,
);

export const homeAboutRouter = router;
