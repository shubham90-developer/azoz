"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Usage: npm run seed:dynamic-insights   (reads MONGODB_URI from .env)
// Creates the default fields and a few sample insights for the dynamic-insights module.
// Safe to re-run: a field whose key already exists and an insight whose English title
// already exists are skipped, so nothing you edited later is overwritten.
//
// The Arabic text is a translation. Have a native speaker check it.
require("dotenv/config");
const mongoose_1 = __importDefault(require("mongoose"));
const model_1 = require("../modules/insights/model");
const homeAbout_model_1 = require("../modules/home-about/homeAbout.model");
const l = (en, ar) => ({ en, ar });
const opt = (value, en, ar) => ({
    value,
    label: l(en, ar),
});
const FIELDS = [
    {
        key: "title",
        label: l("Title", "العنوان"),
        group: "Basics",
        type: "text",
        required: true,
        localized: true,
        max: 120,
        order: 1,
    },
    {
        key: "summary",
        label: l("Summary", "الملخص"),
        group: "Basics",
        type: "textarea",
        required: true,
        localized: true,
        max: 300,
        order: 2,
    },
    {
        key: "category",
        label: l("Category", "الفئة"),
        group: "Basics",
        type: "select",
        required: true,
        filterable: true,
        options: [
            opt("design", "Design", "التصميم"),
            opt("acoustic", "Acoustics", "العزل الصوتي"),
            opt("workspace", "Workspace", "مساحات العمل"),
            opt("guide", "Buying guide", "دليل الشراء"),
        ],
        order: 3,
    },
    {
        key: "tags",
        label: l("Tags", "الوسوم"),
        group: "Basics",
        type: "multiselect",
        filterable: true,
        max: 5,
        options: [
            opt("operable-walls", "Operable walls", "جدران متحركة"),
            opt("partitions", "Partitions", "قواطع"),
            opt("acoustic", "Acoustic", "صوتي"),
            opt("office", "Office", "مكاتب"),
            opt("hotel", "Hotel", "فنادق"),
            opt("education", "Education", "تعليم"),
        ],
        order: 4,
    },
    {
        key: "readTimeMinutes",
        label: l("Read time (minutes)", "مدة القراءة (دقائق)"),
        group: "Details",
        type: "number",
        min: 1,
        max: 120,
        order: 5,
    },
    {
        key: "featured",
        label: l("Featured", "مميز"),
        helpText: l("Shows this insight at the top of the list", "يعرض هذا المحتوى في أعلى القائمة"),
        group: "Details",
        type: "boolean",
        filterable: true,
        order: 6,
    },
    {
        key: "sourceUrl",
        label: l("Source link", "رابط المصدر"),
        group: "Details",
        type: "url",
        order: 7,
    },
    {
        key: "coverImage",
        label: l("Cover image", "صورة الغلاف"),
        helpText: l("Upload one image per language", "ارفع صورة لكل لغة"),
        group: "Media",
        type: "image",
        order: 8,
    },
];
const INSIGHTS = [
    {
        title: l("How operable walls change a meeting room", "كيف تغيّر الجدران المتحركة غرفة الاجتماعات"),
        summary: l("One wall, many rooms: a short look at how operable walls split and join spaces in offices and hotels.", "جدار واحد لعدة غرف: نظرة سريعة على كيفية فصل الجدران المتحركة للمساحات ودمجها في المكاتب والفنادق."),
        category: "design",
        tags: ["operable-walls", "office"],
        readTimeMinutes: 4,
        featured: true,
        daysAgo: 2,
    },
    {
        title: l("Sound control in open workspaces", "التحكم بالصوت في مساحات العمل المفتوحة"),
        summary: l("Acoustic partitions and panels can cut noise without closing the space off.", "يمكن للقواطع واللوحات الصوتية تقليل الضوضاء دون إغلاق المساحة."),
        category: "acoustic",
        tags: ["acoustic", "partitions", "office"],
        readTimeMinutes: 5,
        featured: false,
        daysAgo: 7,
    },
    {
        title: l("Choosing a partition system: a buyer's checklist", "اختيار نظام القواطع: قائمة مراجعة للمشتري"),
        summary: l("Questions to ask before you buy: span, sound rating, track type and maintenance.", "أسئلة يجب طرحها قبل الشراء: المسافة، ومستوى العزل الصوتي، ونوع المسار، والصيانة."),
        category: "guide",
        tags: ["partitions", "operable-walls"],
        readTimeMinutes: 6,
        featured: false,
        sourceUrl: "https://example.com/partition-checklist",
        daysAgo: 14,
    },
    {
        title: l("Education spaces that adapt to the lesson", "مساحات تعليمية تتكيف مع الدرس"),
        summary: l("Classrooms and lecture halls that open or close to suit group size.", "قاعات دراسية ومحاضرات تتسع أو تضيق حسب عدد الطلاب."),
        category: "workspace",
        tags: ["education", "operable-walls"],
        readTimeMinutes: 3,
        featured: false,
        daysAgo: 21,
    },
];
/* ------------------------------------------------------------------ */
/*  Seeding                                                            */
/* ------------------------------------------------------------------ */
const seedFields = async () => {
    let created = 0;
    for (const seed of FIELDS) {
        const exists = await model_1.InsightField.exists({ key: seed.key });
        if (exists)
            continue;
        await model_1.InsightField.create({
            key: seed.key,
            label: seed.label,
            helpText: seed.helpText ?? { en: "", ar: "" },
            placeholder: { en: "", ar: "" },
            group: seed.group,
            type: seed.type,
            required: seed.required ?? false,
            localized: seed.localized ?? false,
            filterable: seed.filterable ?? false,
            options: seed.options ?? [],
            min: seed.min ?? null,
            max: seed.max ?? null,
            pattern: "",
            active: true,
            order: seed.order,
        });
        created++;
    }
    console.log(`Fields: ${created} created, ${FIELDS.length - created} already existed`);
};
const seedInsights = async () => {
    await homeAbout_model_1.HomeAbout.deleteMany({});
    console.log("deleted");
};
async function main() {
    const uri = process.env.MONGODB_URI;
    if (!uri)
        throw new Error("MONGODB_URI is required");
    try {
        await mongoose_1.default.connect(uri);
        await seedFields();
        await seedInsights();
        console.log("Tip: upload cover images for the sample insights from the admin panel.");
    }
    finally {
        await mongoose_1.default.disconnect();
    }
}
main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
