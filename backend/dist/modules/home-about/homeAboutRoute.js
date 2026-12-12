"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.homeAboutRouter = void 0;
const express_1 = require("express");
const upload_1 = require("../../middlewares/upload");
const homeAboutController_1 = require("./homeAboutController");
const homeAbout_interface_1 = require("./homeAbout.interface");
const router = (0, express_1.Router)();
// Public: the home page reads the content
router.get("/", homeAboutController_1.getHomeAboutContent);
// Admin only. requireAdmin runs before multer, so unauthenticated requests never upload files.
router.patch("/", upload_1.upload.fields([
    { name: "image0", maxCount: 1 },
    { name: "image1", maxCount: 1 },
    { name: "breadcrumbImage", maxCount: 1 },
    ...Array.from({ length: homeAbout_interface_1.MAX_MEMBERS }, (_, i) => ({
        name: `memberPhoto${i}`,
        maxCount: 1,
    })),
]), homeAboutController_1.updateHomeAboutContent);
exports.homeAboutRouter = router;
