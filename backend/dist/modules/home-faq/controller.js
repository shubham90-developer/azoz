"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateHomeFaq = exports.getHomeFaq = void 0;
const model_1 = require("./model");
const validation_1 = require("./validation");
const upload_1 = require("../../middlewares/upload");
const LANGS = ["en", "ar"];
const POSTER_FOLDER = "audit-website/home-faq/poster";
const l = (en, ar) => ({ en, ar });
const q = (question, answer) => ({
    question: l(...question),
    answer: l(...answer),
    isActive: true,
});
// Default content, inserted only when the collection is empty.
// The Arabic text is a translation. Have a native speaker check it.
const DEFAULT_DATA = {
    label: l("Frequently Asked Questions", "الأسئلة الشائعة"),
    title: l("Got questions? Start here", "لديك أسئلة؟ ابدأ من هنا"),
    description: l("Browse our frequently asked questions to learn more about our services, project process, timelines, design solutions, and support. Find clear answers to help you make informed decisions.", "تصفح الأسئلة الشائعة لدينا لمعرفة المزيد عن خدماتنا وآلية العمل في المشاريع والجداول الزمنية وحلول التصميم والدعم. ستجد إجابات واضحة تساعدك على اتخاذ قرارات مدروسة."),
    tabsLabel: l("FAQ categories", "فئات الأسئلة"),
    video: {
        youtubeId: l("zBGTkVAdyo4", "zBGTkVAdyo4"),
        poster: { en: [], ar: [] },
        introLabel: l("Intro video", "فيديو تعريفي"),
        caption: l("Meet the team behind your space", "تعرّف على الفريق الذي يقف وراء مساحتك"),
        playLabel: l("Play introduction video", "تشغيل الفيديو التعريفي"),
    },
    categories: [
        {
            name: l("General", "عام"),
            isActive: true,
            questions: [
                q(["What services do you offer?", "ما الخدمات التي تقدمونها؟"], [
                    "We provide interior design, space planning, operable wall systems, movable partitions, acoustic solutions, project management, and turnkey fit-out services.",
                    "نقدم خدمات التصميم الداخلي وتخطيط المساحات وأنظمة الجدران المتحركة والفواصل المتنقلة والحلول الصوتية وإدارة المشاريع وخدمات التجهيز الداخلي الشاملة.",
                ]),
                q(["What industries do you serve?", "ما القطاعات التي تخدمونها؟"], [
                    "We serve hospitality, commercial offices, educational institutions, conference centers, restaurants, exhibition halls, and residential projects.",
                    "نخدم قطاعات الضيافة والمكاتب التجارية والمؤسسات التعليمية ومراكز المؤتمرات والمطاعم وقاعات المعارض والمشاريع السكنية.",
                ]),
            ],
        },
        {
            name: l("Project", "المشاريع"),
            isActive: true,
            questions: [
                q(["How long does a typical project take?", "كم يستغرق المشروع عادةً؟"], [
                    "Project timelines vary based on scope and complexity. Most projects are completed within a few weeks to several months.",
                    "تختلف المدد الزمنية للمشاريع بحسب النطاق والتعقيد. تُنجز معظم المشاريع خلال عدة أسابيع إلى عدة أشهر.",
                ]),
                q([
                    "Do you provide customized design solutions?",
                    "هل تقدمون حلول تصميم مخصصة؟",
                ], [
                    "Yes, all our solutions are tailored to meet the specific requirements, objectives, and budget of each client.",
                    "نعم، جميع حلولنا مصممة خصيصًا لتلبية المتطلبات والأهداف والميزانية الخاصة بكل عميل.",
                ]),
                q(["What are operable walls?", "ما هي الجدران المتحركة؟"], [
                    "Operable walls are movable partition systems that allow large spaces to be divided into smaller functional areas while maintaining flexibility.",
                    "الجدران المتحركة هي أنظمة فواصل متنقلة تتيح تقسيم المساحات الكبيرة إلى مناطق وظيفية أصغر مع الحفاظ على المرونة.",
                ]),
            ],
        },
        {
            name: l("Support", "الدعم"),
            isActive: true,
            questions: [
                q([
                    "What support do you provide after installation?",
                    "ما الدعم الذي تقدمونه بعد التركيب؟",
                ], [
                    "We provide 24/7 support, regular maintenance and quick service visits, so your space keeps working smoothly for years.",
                    "نوفر دعمًا على مدار الساعة وصيانة دورية وزيارات خدمة سريعة ليواصل مكانك العمل بسلاسة لسنوات.",
                ]),
                q(["How can I reach your team?", "كيف يمكنني التواصل مع فريقكم؟"], [
                    "Use the contact page to send us a message any time. Our support team is available 24/7 and will get back to you quickly.",
                    "استخدم صفحة التواصل لإرسال رسالة إلينا في أي وقت. فريق الدعم متاح على مدار الساعة وسيرد عليك بسرعة.",
                ]),
            ],
        },
    ],
};
/* -------------------------------- Helpers -------------------------------- */
const getOrCreate = async () => {
    const existing = await model_1.HomeFaq.findOne();
    if (existing)
        return existing;
    return model_1.HomeFaq.create(DEFAULT_DATA);
};
const zodMessage = (error) => error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
// Multipart bodies send nested objects as JSON strings. Parse them back
// so the Zod schema receives the structure it expects.
const normalizeBody = (body) => {
    const out = {};
    for (const [key, value] of Object.entries(body)) {
        if (typeof value === "string" && /^[\[{]/.test(value.trim())) {
            try {
                out[key] = JSON.parse(value);
                continue;
            }
            catch {
                // not valid JSON, keep the raw string and let validation report it
            }
        }
        out[key] = value;
    }
    return out;
};
const filesFor = (req, name) => {
    const f = req.files;
    if (!f)
        return [];
    if (Array.isArray(f))
        return f.filter((x) => x.fieldname === name);
    return f[name] ?? [];
};
/* -------------------------------- Handlers -------------------------------- */
// GET /api/home-faq  (public)
// Hidden categories and questions are removed, and so are categories left with
// no visible question. Add ?all=true (admin) to get everything.
const getHomeFaq = async (req, res) => {
    try {
        const doc = await getOrCreate();
        if (req.query.all === "true") {
            res.status(200).json({ status: "success", data: doc });
            return;
        }
        const data = doc.toObject();
        data.categories = data.categories
            .filter((c) => c.isActive)
            .map((c) => ({ ...c, questions: c.questions.filter((x) => x.isActive) }))
            .filter((c) => c.questions.length > 0);
        res.status(200).json({ status: "success", data });
    }
    catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
exports.getHomeFaq = getHomeFaq;
// PATCH /api/home-faq  (multipart/form-data)
// A part that is sent replaces the saved one. posterEn / posterAr replace the video poster.
const updateHomeFaq = async (req, res) => {
    try {
        const parsed = validation_1.updateHomeFaqSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success) {
            res
                .status(400)
                .json({ status: "error", message: zodMessage(parsed.error) });
            return;
        }
        const doc = await getOrCreate();
        const { label, title, description, tabsLabel, video, categories } = parsed.data;
        const toDelete = [];
        if (label)
            doc.set("label", label);
        if (title)
            doc.set("title", title);
        if (description)
            doc.set("description", description);
        if (tabsLabel)
            doc.set("tabsLabel", tabsLabel);
        // set the video text one key at a time so the poster is not wiped
        if (video) {
            for (const [k, v] of Object.entries(video))
                doc.set(`video.${k}`, v);
        }
        // categories: the whole list is replaced, so removed ones disappear
        if (categories) {
            doc.set("categories", categories.map(({ _id, questions, ...c }) => ({
                ...c,
                questions: questions.map(({ _id: _qid, ...x }) => x),
            })));
        }
        // poster: a new file replaces the saved one
        for (const lang of LANGS) {
            const selected = filesFor(req, lang === "en" ? "posterEn" : "posterAr");
            if (!selected.length)
                continue;
            const uploaded = await (0, upload_1.uploadMany)(selected.slice(0, 1), POSTER_FOLDER, "image");
            const current = doc.get(`video.poster.${lang}`) ?? [];
            toDelete.push(...current.map((m) => m.publicId).filter(Boolean));
            doc.set(`video.poster.${lang}`, uploaded.map((m) => ({ url: m.url, publicId: m.publicId })));
        }
        await doc.save();
        await Promise.allSettled(toDelete.map((id) => (0, upload_1.deleteFromCloudinary)(id, "image")));
        res.status(200).json({ status: "success", data: doc });
    }
    catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
exports.updateHomeFaq = updateHomeFaq;
