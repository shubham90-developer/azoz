import { Router } from "express";
import {
  getProjects,
  getProjectsSection,
  getProjectById,
  getAdminProjects,
  getAdminProjectById,
  updateProjectsSection,
  createProject,
  updateProject,
  deleteProject,
} from "./controller";
import { upload } from "../../middlewares/upload";

const router = Router();

// upload.any() is needed because gallery images use dynamic field names
// such as tabImagesEn_0 and tabImagesAr_1.
const projectFiles = upload.any();

// IMPORTANT: static paths (/section, /admin) must stay ABOVE "/:id",
// otherwise "section" / "admin" would be treated as an id.

// public
router.get("/", getProjects);
router.get("/section", getProjectsSection);

// admin reads
router.get("/admin", getAdminProjects);
router.get("/admin/:id", getAdminProjectById);

// public
router.get("/:id", getProjectById);

// admin writes
// IMPORTANT: add your admin auth middleware (requireAdmin) before these in production
router.patch("/section", updateProjectsSection);
router.post("/", projectFiles, createProject);
router.patch("/:id", projectFiles, updateProject);
router.delete("/:id", deleteProject);

export const projectRouter = router;
