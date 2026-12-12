"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trustedClientsRouter = void 0;
const express_1 = require("express");
const controlle_1 = require("./controlle");
const upload_1 = require("../../middlewares/upload");
const router = (0, express_1.Router)();
// logo files, field name must match the controller ("logos")
const logoFiles = upload_1.upload.fields([{ name: "logos", maxCount: 200 }]);
router.get("/", controlle_1.getTrustedClients); // public
// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch("/", logoFiles, controlle_1.updateTrustedClients);
exports.trustedClientsRouter = router;
