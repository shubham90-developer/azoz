"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Service = void 0;
const mongoose_1 = require("mongoose");
const interface_1 = require("./interface");
/* ---------- reusable pieces ---------- */
const localizedString = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
// Same as above but allowed to be empty (optional text)
const optionalLocalizedString = {
    en: { type: String, default: "", trim: true },
    ar: { type: String, default: "", trim: true },
};
const localizedStringSchema = new mongoose_1.Schema(localizedString, { _id: false });
const mediaSchema = new mongoose_1.Schema({
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
}, { _id: false });
const localizedMedia = {
    en: { type: [mediaSchema], default: [] },
    ar: { type: [mediaSchema], default: [] },
};
const iconField = { type: String, enum: interface_1.SERVICE_ICONS, required: true };
/* ---------- sub-schemas ---------- */
const cardSchema = new mongoose_1.Schema({
    title: localizedString,
    tagline: localizedString,
    description: localizedString,
    icon: iconField,
}, { _id: false });
const heroSchema = new mongoose_1.Schema({
    eyebrow: localizedString,
    heading: localizedString,
    paragraph: localizedString,
    contactButtonLabel: localizedString,
    contactButtonHref: { type: String, default: "/contact", trim: true },
    phone: { type: String, default: "", trim: true },
}, { _id: false });
const overviewSchema = new mongoose_1.Schema({
    heading: localizedString,
    paragraphs: { type: [localizedStringSchema], default: [] },
}, { _id: false });
const whatIsSchema = new mongoose_1.Schema({
    heading: localizedString,
    text: localizedString,
    applications: { type: [localizedStringSchema], default: [] },
}, { _id: false });
const systemTypeSchema = new mongoose_1.Schema({
    heading: localizedString,
    name: localizedString,
    text: localizedString,
    featuresLabel: localizedString,
    features: { type: [localizedStringSchema], default: [] },
});
const benefitItemSchema = new mongoose_1.Schema({
    icon: iconField,
    title: localizedString,
    text: localizedString,
});
const benefitsSchema = new mongoose_1.Schema({
    heading: localizedString,
    items: { type: [benefitItemSchema], default: [] },
}, { _id: false });
const placesSchema = new mongoose_1.Schema({
    label: localizedString,
    heading: localizedString,
    places: { type: [localizedStringSchema], default: [] },
}, { _id: false });
const whyItemSchema = new mongoose_1.Schema({
    icon: iconField,
    title: localizedString,
    text: localizedString,
});
const whyChooseUsSchema = new mongoose_1.Schema({
    label: localizedString,
    heading: localizedString,
    items: { type: [whyItemSchema], default: [] },
}, { _id: false });
const faqItemSchema = new mongoose_1.Schema({
    question: localizedString,
    answer: localizedString,
});
const faqSchema = new mongoose_1.Schema({
    label: localizedString,
    heading: localizedString,
    description: optionalLocalizedString,
    items: { type: [faqItemSchema], default: [] },
}, { _id: false });
const seoSchema = new mongoose_1.Schema({
    metaTitle: localizedString,
    metaDescription: localizedString,
}, { _id: false });
const overviewPhotoSchema = new mongoose_1.Schema({
    image: localizedMedia,
    alt: optionalLocalizedString,
});
/* ---------- service ---------- */
const serviceSchema = new mongoose_1.Schema({
    slug: { type: String, required: true, trim: true, lowercase: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    card: cardSchema,
    hero: heroSchema,
    overview: overviewSchema,
    whatIs: whatIsSchema,
    systemTypes: { type: [systemTypeSchema], default: [] },
    benefits: benefitsSchema,
    places: placesSchema,
    whyChooseUs: whyChooseUsSchema,
    faq: faqSchema,
    seo: seoSchema,
    // media
    cardImage: localizedMedia,
    heroImage: localizedMedia,
    overviewPhotos: { type: [overviewPhotoSchema], default: [] },
    seoImage: localizedMedia,
}, { timestamps: true });
serviceSchema.index({ slug: 1 }, { unique: true });
serviceSchema.index({ isActive: 1, order: 1 });
exports.Service = (0, mongoose_1.model)("Service", serviceSchema);
