"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serviceRouter = void 0;
const express_1 = require("express");
const controller_1 = require("./controller");
const upload_1 = require("../../middlewares/upload");
const router = (0, express_1.Router)();
// upload.any() is needed because overview photos use dynamic field names
// such as overviewPhotoEn_0 and overviewPhotoAr_1.
const serviceFiles = upload_1.upload.any();
// public
router.get("/", controller_1.getServices);
// admin read. Must stay above "/:id", otherwise "admin" would be treated as an id.
router.get("/admin", controller_1.getAdminServices);
// public
router.get("/:id", controller_1.getServiceById);
// admin writes. requireAdmin runs before multer, so unauthenticated requests never upload files.
router.post("/", serviceFiles, controller_1.createService);
router.patch("/:id", serviceFiles, controller_1.updateService);
router.delete("/:id", controller_1.deleteService);
exports.serviceRouter = router;
