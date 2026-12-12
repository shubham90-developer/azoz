"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HomeAbout = void 0;
const mongoose_1 = require("mongoose");
const homeAbout_interface_1 = require("./homeAbout.interface");
const localizedSchema = new mongoose_1.Schema({
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
}, { _id: false });
const mediaSchema = new mongoose_1.Schema({
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
}, { _id: false });
const imageSchema = new mongoose_1.Schema({
    image: { type: mediaSchema, default: () => ({}) },
    alt: { type: localizedSchema, required: true },
}, { _id: false });
const buttonSchema = new mongoose_1.Schema({
    label: { type: localizedSchema, required: true },
    href: { type: String, required: true, trim: true },
}, { _id: false });
const loc = { type: localizedSchema, required: true };
const sub = (def) => new mongoose_1.Schema(def, { _id: false });
const cardDef = { title: loc, text: loc };
const sections = {
    seo: sub({ title: String, description: String }),
    breadcrumb: sub({
        eyebrow: loc,
        title: loc,
        accent: loc,
        homeLabel: loc,
        currentLabel: loc,
        image: mediaSchema,
    }),
    overview: sub({
        badge: loc,
        title: loc,
        description: loc,
        cards: [sub(cardDef)],
    }),
    values: sub({
        badge: loc,
        title: loc,
        items: [sub({ ...cardDef, icon: String })],
    }),
    team: sub({
        badge: loc,
        title: loc,
        description: loc,
        members: [
            sub({
                key: String,
                name: loc,
                role: loc,
                photo: mediaSchema,
                linkedin: { type: String, default: "" },
                email: { type: String, default: "" },
            }),
        ],
    }),
};
const homeAboutSchema = new mongoose_1.Schema({
    ...sections,
    singleton: { type: String, unique: true, default: "home-about" },
    badge: { type: localizedSchema, required: true },
    title: { type: localizedSchema, required: true },
    paragraphs: {
        type: [localizedSchema],
        default: [],
        validate: {
            validator: (v) => v.length <= homeAbout_interface_1.MAX_PARAGRAPHS,
            message: `At most ${homeAbout_interface_1.MAX_PARAGRAPHS} paragraphs`,
        },
    },
    chips: {
        type: [localizedSchema],
        default: [],
        validate: {
            validator: (v) => v.length <= homeAbout_interface_1.MAX_CHIPS,
            message: `At most ${homeAbout_interface_1.MAX_CHIPS} chips`,
        },
    },
    experience: {
        value: { type: localizedSchema, required: true },
        label: { type: localizedSchema, required: true },
    },
    primaryButton: { type: buttonSchema, required: true },
    secondaryButton: { type: buttonSchema, required: true },
    images: {
        type: [imageSchema],
        default: [],
        validate: {
            validator: (v) => v.length === homeAbout_interface_1.IMAGE_COUNT,
            message: `Exactly ${homeAbout_interface_1.IMAGE_COUNT} images are required`,
        },
    },
}, { timestamps: true });
exports.HomeAbout = (0, mongoose_1.model)("HomeAbout", homeAboutSchema);
