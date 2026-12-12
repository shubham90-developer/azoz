"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.counterRouter = void 0;
const express_1 = require("express");
const controller_1 = require("./controller");
const upload_1 = require("../../middlewares/upload");
const router = (0, express_1.Router)();
router.get("/", controller_1.getCounter); // public
// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch("/", upload_1.upload.fields([
    { name: "imageEn", maxCount: 1 },
    { name: "imageAr", maxCount: 1 },
]), controller_1.updateCounter);
exports.counterRouter = router;
