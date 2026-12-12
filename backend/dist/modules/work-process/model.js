"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkProcess = void 0;
const mongoose_1 = require("mongoose");
const interface_1 = require("./interface");
const localizedString = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const stepSchema = new mongoose_1.Schema({
    icon: { type: String, enum: interface_1.WORK_PROCESS_ICONS, required: true },
    title: localizedString,
    text: localizedString,
}, { _id: false });
const workProcessSchema = new mongoose_1.Schema({
    label: localizedString,
    watermark: localizedString,
    title: localizedString,
    description: localizedString,
    stepLabel: localizedString,
    steps: { type: [stepSchema], default: [] },
}, { timestamps: true });
exports.WorkProcess = (0, mongoose_1.model)("WorkProcess", workProcessSchema);
