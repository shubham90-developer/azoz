"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workProcessRouter = void 0;
const express_1 = require("express");
const controller_1 = require("./controller");
const router = (0, express_1.Router)();
router.get("/", controller_1.getWorkProcess); // public
// IMPORTANT: add your admin auth middleware (requireAdmin) before this in production
router.patch("/", controller_1.updateWorkProcess);
exports.workProcessRouter = router;
