import { Router } from "express";
import { getWorkProcess, updateWorkProcess } from "./controller";

const router = Router();

router.get("/", getWorkProcess); // public

// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch("/", updateWorkProcess);

export const workProcessRouter = router;
