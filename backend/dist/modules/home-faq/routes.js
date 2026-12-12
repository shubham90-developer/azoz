"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.homeFaqRouter = void 0;
const express_1 = require("express");
const controller_1 = require("./controller");
const upload_1 = require("../../middlewares/upload");
const router = (0, express_1.Router)();
router.get("/", controller_1.getHomeFaq); // public
// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch("/", upload_1.upload.fields([
    { name: "posterEn", maxCount: 1 },
    { name: "posterAr", maxCount: 1 },
]), controller_1.updateHomeFaq);
exports.homeFaqRouter = router;
