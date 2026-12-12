"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectRouter = void 0;
const express_1 = require("express");
const controller_1 = require("./controller");
const upload_1 = require("../../middlewares/upload");
const router = (0, express_1.Router)();
// upload.any() is needed because gallery images use dynamic field names
// such as tabImagesEn_0 and tabImagesAr_1.
const projectFiles = upload_1.upload.any();
// IMPORTANT: static paths (/section, /admin) must stay ABOVE "/:id",
// otherwise "section" / "admin" would be treated as an id.
// public
router.get("/", controller_1.getProjects);
router.get("/section", controller_1.getProjectsSection);
// admin reads
router.get("/admin", controller_1.getAdminProjects);
router.get("/admin/:id", controller_1.getAdminProjectById);
// public
router.get("/:id", controller_1.getProjectById);
// admin writes
// IMPORTANT: add your admin auth middleware (requireAdmin) before these in production
router.patch("/section", controller_1.updateProjectsSection);
router.post("/", projectFiles, controller_1.createProject);
router.patch("/:id", projectFiles, controller_1.updateProject);
router.delete("/:id", controller_1.deleteProject);
exports.projectRouter = router;
