"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HomeFaq = void 0;
const mongoose_1 = require("mongoose");
const localizedString = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const mediaSchema = new mongoose_1.Schema({
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
}, { _id: false });
const localizedMedia = {
    en: { type: [mediaSchema], default: [] },
    ar: { type: [mediaSchema], default: [] },
};
const questionSchema = new mongoose_1.Schema({
    question: localizedString,
    answer: localizedString,
    isActive: { type: Boolean, default: true },
}, { _id: true });
const categorySchema = new mongoose_1.Schema({
    name: localizedString,
    isActive: { type: Boolean, default: true },
    questions: { type: [questionSchema], default: [] },
}, { _id: true });
const homeFaqSchema = new mongoose_1.Schema({
    label: localizedString,
    title: localizedString,
    description: localizedString,
    tabsLabel: localizedString,
    video: {
        youtubeId: localizedString,
        poster: localizedMedia,
        introLabel: localizedString,
        caption: localizedString,
        playLabel: localizedString,
    },
    categories: { type: [categorySchema], default: [] },
}, { timestamps: true });
exports.HomeFaq = (0, mongoose_1.model)("HomeFaq", homeFaqSchema);
