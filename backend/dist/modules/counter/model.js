"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Counter = void 0;
const mongoose_1 = require("mongoose");
const interface_1 = require("./interface");
const localizedString = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const mediaSchema = new mongoose_1.Schema({
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
}, { _id: false });
const statSchema = new mongoose_1.Schema({
    icon: { type: String, enum: interface_1.COUNTER_ICONS, required: true },
    value: { type: Number, required: true, min: 0 },
    suffix: { type: String, default: "", trim: true },
    label: localizedString,
}, { _id: false });
const counterSchema = new mongoose_1.Schema({
    label: localizedString,
    title: localizedString,
    image: {
        en: { type: [mediaSchema], default: [] },
        ar: { type: [mediaSchema], default: [] },
    },
    stats: { type: [statSchema], default: [] },
}, { timestamps: true });
exports.Counter = (0, mongoose_1.model)("Counter", counterSchema);
