import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { getTermsAndConditions, updateTermsAndConditions } from "./controller";

const router = Router();
router.get("/", getTermsAndConditions);
router.patch("/", requireAdmin, updateTermsAndConditions);

// Mount at /terms-and-conditions in backend/routes/index.ts (base: /v1/api).
export const termsAndConditionsRouter = router;
