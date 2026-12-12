import { Router } from "express";
import {
  getFields,
  getAdminFields,
  createField,
  updateField,
  deleteField,
  getRecords,
  getAdminRecords,
  getRecordById,
  getAdminRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
} from "./controller";
import { upload } from "../../middlewares/upload";

const router = Router();

// Image fields are checked in the controller (their names come from the field list)
const recordFiles = upload.any();

// IMPORTANT: static paths (/fields, /admin/...) must stay ABOVE "/:id",
// otherwise "fields" and "admin" would be read as record ids.

/* ---------- public ---------- */
router.get("/fields", getFields); // active field definitions (to build forms)
router.get("/", getRecords); // published records, paged and filterable

/* ---------- admin reads ---------- */
router.get("/admin/fields", getAdminFields);
router.get("/admin/list", getAdminRecords);
router.get("/admin/:id", getAdminRecordById);

/* ---------- public read by id ---------- */
router.get("/:id", getRecordById);

/* ---------- admin writes ---------- */
router.post("/fields", createField);
router.patch("/fields/:id", updateField);
router.delete("/fields/:id", deleteField);

// requireAdmin runs before multer, so nothing is uploaded without a valid token
router.post("/", recordFiles, createRecord);
router.patch("/:id", recordFiles, updateRecord);
router.delete("/:id", deleteRecord);

export const dynamicInsightRouter = router;
