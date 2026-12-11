import { Router } from "express";
import {
  getServices,
  getServiceById,
  getAdminServices,
  createService,
  updateService,
  deleteService,
} from "./controller";
import { upload } from "../../middlewares/upload";

const router = Router();

// upload.any() is needed because overview photos use dynamic field names
// such as overviewPhotoEn_0 and overviewPhotoAr_1.
const serviceFiles = upload.any();

// public
router.get("/", getServices);

// admin read. Must stay above "/:id", otherwise "admin" would be treated as an id.
router.get("/admin", getAdminServices);

// public
router.get("/:id", getServiceById);

// admin writes. requireAdmin runs before multer, so unauthenticated requests never upload files.
router.post("/", serviceFiles, createService);
router.patch("/:id", serviceFiles, updateService);
router.delete("/:id", deleteService);

export const serviceRouter = router;
