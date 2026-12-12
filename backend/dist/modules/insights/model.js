"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamicInsight = exports.InsightField = void 0;
const mongoose_1 = require("mongoose");
const interface_1 = require("./interface");
/* ---------- reusable pieces (same as the insights module) ---------- */
const localized = {
    en: { type: String, trim: true, default: "" },
    ar: { type: String, trim: true, default: "" },
};
const localizedRequired = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
/* ---------- field definition ---------- */
const optionSchema = new mongoose_1.Schema({
    value: { type: String, required: true, trim: true },
    label: localizedRequired,
}, { _id: false });
const fieldSchema = new mongoose_1.Schema({
    key: { type: String, required: true, unique: true, trim: true },
    label: localizedRequired,
    helpText: localized,
    placeholder: localized,
    group: { type: String, trim: true, default: "" },
    type: { type: String, enum: interface_1.FIELD_TYPES, required: true },
    required: { type: Boolean, default: false },
    localized: { type: Boolean, default: false },
    filterable: { type: Boolean, default: false },
    options: { type: [optionSchema], default: () => [] },
    min: { type: Number, default: null },
    max: { type: Number, default: null },
    pattern: { type: String, default: "" },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
}, { timestamps: true });
fieldSchema.index({ active: 1, order: 1 });
exports.InsightField = (0, mongoose_1.model)("InsightField", fieldSchema);
/* ---------- record ---------- */
// `data` is Mixed on purpose: its keys come from InsightField documents, not
// from this schema. The controller checks every write against those fields.
const dynamicInsightSchema = new mongoose_1.Schema({
    data: { type: mongoose_1.Schema.Types.Mixed, default: () => ({}) },
    status: { type: String, enum: interface_1.RECORD_STATUSES, default: "draft" },
    publishedAt: { type: Date, default: Date.now },
    order: { type: Number, default: 0 },
}, { timestamps: true });
dynamicInsightSchema.index({ status: 1, publishedAt: -1 });
dynamicInsightSchema.index({ order: 1, publishedAt: -1 });
exports.DynamicInsight = (0, mongoose_1.model)("DynamicInsight", dynamicInsightSchema);
