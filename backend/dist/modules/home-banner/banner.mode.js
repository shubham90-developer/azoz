"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Banner = void 0;
const mongoose_1 = require("mongoose");
const localizedString = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const mediaSchema = new mongoose_1.Schema({
    url: { type: String, required: true },
    publicId: { type: String, required: true },
}, { _id: false });
const localizedMedia = {
    en: { type: [mediaSchema], default: [] },
    ar: { type: [mediaSchema], default: [] },
};
const ctaSchema = new mongoose_1.Schema({
    label: localizedString,
    href: localizedString,
}, { _id: false });
const statSchema = new mongoose_1.Schema({
    value: localizedString,
    label: localizedString,
}, { _id: false });
const bannerSchema = new mongoose_1.Schema({
    eyebrow: localizedString,
    titleStart: localizedString,
    titleHighlight: localizedString,
    titleEnd: localizedString,
    description: localizedString,
    cta: { type: ctaSchema, required: true },
    sideNote: localizedString,
    stats: { type: [statSchema], default: [] },
    verticalText: localizedString,
    order: { type: Number, default: 0 },
    bgImages: localizedMedia,
    bgVideos: localizedMedia,
}, { timestamps: true });
exports.Banner = (0, mongoose_1.model)("Banner", bannerSchema);
