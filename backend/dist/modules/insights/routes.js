"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamicInsightRouter = void 0;
const express_1 = require("express");
const controller_1 = require("./controller");
const upload_1 = require("../../middlewares/upload");
const router = (0, express_1.Router)();
// Image fields are checked in the controller (their names come from the field list)
const recordFiles = upload_1.upload.any();
// IMPORTANT: static paths (/fields, /admin/...) must stay ABOVE "/:id",
// otherwise "fields" and "admin" would be read as record ids.
/* ---------- public ---------- */
router.get("/fields", controller_1.getFields); // active field definitions (to build forms)
router.get("/", controller_1.getRecords); // published records, paged and filterable
/* ---------- admin reads ---------- */
router.get("/admin/fields", controller_1.getAdminFields);
router.get("/admin/list", controller_1.getAdminRecords);
router.get("/admin/:id", controller_1.getAdminRecordById);
/* ---------- public read by id ---------- */
router.get("/:id", controller_1.getRecordById);
/* ---------- admin writes ---------- */
router.post("/fields", controller_1.createField);
router.patch("/fields/:id", controller_1.updateField);
router.delete("/fields/:id", controller_1.deleteField);
// requireAdmin runs before multer, so nothing is uploaded without a valid token
router.post("/", recordFiles, controller_1.createRecord);
router.patch("/:id", recordFiles, controller_1.updateRecord);
router.delete("/:id", controller_1.deleteRecord);
exports.dynamicInsightRouter = router;
