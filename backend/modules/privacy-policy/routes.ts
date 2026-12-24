import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { getPrivacyPolicy, updatePrivacyPolicy } from "./controller";

const router = Router();
router.get("/", getPrivacyPolicy);
router.patch("/", requireAdmin, updatePrivacyPolicy);

// Mount at /privacy-policy in backend/routes/index.ts (base: /v1/api).
export const privacyPolicyRouter = router;
