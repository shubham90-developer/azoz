import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAdmin } from "../../middlewares/auth";
import {
  getContact,
  updateContact,
  submit,
  list,
  updateStatus,
  deleteEnquiry,
  uploadCatalogue,
  deleteCatalogue,
} from "./controller";
import { upload, catalogueUpload } from "./upload";
const router = Router();
router.get("/", getContact);
router.patch("/", requireAdmin, updateContact);
router.post(
  "/enquiries",
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }),
  (req, res, next) =>
    upload(req, res, (err) => {
      if (err) res.status(400).json({ success: false, message: err.message });
      else next();
    }),
  submit,
);
router.get("/enquiries", requireAdmin, list);
router.patch("/enquiries/:id/status", requireAdmin, updateStatus);
router.delete("/enquiries/:id", requireAdmin, deleteEnquiry);
router.post(
  "/catalogue/:lang",
  requireAdmin,
  (req, res, next) =>
    catalogueUpload(req, res, (err) => {
      if (err) res.status(400).json({ success: false, message: err.message });
      else next();
    }),
  uploadCatalogue,
);
router.delete("/catalogue/:lang", requireAdmin, deleteCatalogue);
export const contactRouter = router;
