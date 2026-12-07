import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { getDashboardStats } from "./dashboard.controller";

const router = Router();

router.get("/stats", requireAdmin, getDashboardStats);

export const dashboardRouter = router;
