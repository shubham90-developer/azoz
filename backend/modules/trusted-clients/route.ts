import { Router } from "express";
import { getTrustedClients, updateTrustedClients } from "./controlle";
import { upload } from "../../middlewares/upload";

const router = Router();

// logo files, field name must match the controller ("logos")
const logoFiles = upload.fields([{ name: "logos", maxCount: 200 }]);

router.get("/", getTrustedClients); // public

// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch("/", logoFiles, updateTrustedClients);

export const trustedClientsRouter = router;
