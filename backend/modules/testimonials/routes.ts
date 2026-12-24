import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { getTestimonial, updateTestimonial, getAdminTestimonial, getTestimonialById, getAdminTestimonialById, createTestimonial, deleteTestimonial } from "./controller";

const router = Router();
router.get("/", getTestimonial);
router.get("/admin", requireAdmin, getAdminTestimonial);
router.get("/admin/:id", requireAdmin, getAdminTestimonialById);
router.get("/:id", getTestimonialById);
router.post("/", requireAdmin, createTestimonial);
router.patch("/:id", requireAdmin, updateTestimonial);
router.delete("/:id", requireAdmin, deleteTestimonial);

// Mount at /testimonials in backend/routes/index.ts (base: /v1/api).
export const testimonialsRouter = router;
