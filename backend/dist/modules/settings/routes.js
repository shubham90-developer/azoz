"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.siteSettingsRouter = void 0;
const express_1 = require("express");
const upload_1 = require("../../middlewares/upload");
const model_1 = require("./model");
const controller_1 = require("./controller");
const router = (0, express_1.Router)();
router.get("/", controller_1.getSettings);
// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch("/", upload_1.upload.fields(model_1.mediaKeys.map((name) => ({ name, maxCount: 1 }))), controller_1.updateSettings);
exports.siteSettingsRouter = router;
