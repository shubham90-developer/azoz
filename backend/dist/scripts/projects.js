"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const mongoose_1 = __importDefault(require("mongoose"));
const model_1 = require("../modules/insights/model");
const l = (en = "", ar = "") => ({ en, ar });
const media = (url = "") => ({
    en: url ? [{ url, publicId: "" }] : [],
    ar: url ? [{ url, publicId: "" }] : [],
});
const link = (en, ar, href) => ({
    label: l(en, ar),
    href: l(href, href),
});
const slug = (s) => s
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
const heading = {
    label: l("Keep In Touch", "ابق على تواصل"),
    title: l("Latest Updates From Our Team", "آخر التحديثات من فريقنا"),
    description: l("The latest news, updates and milestones from across the company.", "آخر الأخبار والتحديثات والإنجازات من جميع أنحاء الشركة."),
};
const promoTitle = l("A safer, smarter tomorrow together.", "معاً نحو غد أكثر أماناً وذكاءً.");
const banner = {
    eyebrow: l("NEWS, IDEAS & INSPIRATION", "أخبار وأفكار وإلهام"),
    title: l("Explore Our", "استكشف"),
    accent: l("Insights", "رؤانا"),
    description: l(),
    homeLabel: l("Home", "الرئيسية"),
    image: media("/img/breadcrumb/1.png"),
};
const seo = {
    metaTitle: l("Insights | ALTHARWANEYA INTERIOR SOLUTIONS UAE", "رؤى | الثروانية للحلول الداخلية الإمارات"),
    metaDescription: l("Explore the latest insights, industry trends, expert tips, and informative articles on interior design, operable wall systems, movable partitions, acoustic solutions, and modern workspace design across the UAE.", "استكشف أحدث الرؤى واتجاهات القطاع ونصائح الخبراء والمقالات حول التصميم الداخلي والجدران المتحركة والقواطع والحلول الصوتية وتصميم مساحات العمل الحديثة في الإمارات."),
    ogTitle: l("Insights & Articles | ALTHARWANEYA INTERIOR SOLUTIONS", "رؤى ومقالات | الثروانية للحلول الداخلية"),
    ogDescription: l("Stay updated with the latest interior design trends, innovative partition solutions, acoustic technologies, and expert insights from ALTHARWANEYA INTERIOR SOLUTIONS.", "تابع أحدث اتجاهات التصميم الداخلي وحلول القواطع المبتكرة والتقنيات الصوتية ورؤى الخبراء من الثروانية للحلول الداخلية."),
    ogImage: media(),
};
const content = {
    singleton: "insights-content",
    home: {
        ...heading,
        viewAllButton: link("View All Insights", "عرض جميع الرؤى", "/blog"),
        listCount: 3,
    },
    listing: {
        banner: { ...banner, currentLabel: l("Insights", "الرؤى") },
        highlights: heading,
        social: {
            enabled: true,
            platform: "instagram",
            text: l("People, places, possibilities. Behind every quiet shift is a team that showed up early - meet the officers and engineers keeping our sites running.", "أشخاص وأماكن وإمكانات. خلف كل مناوبة هادئة فريق حضر مبكراً، تعرف على الموظفين والمهندسين الذين يحافظون على تشغيل مواقعنا."),
            postedAt: new Date("2026-07-11T00:00:00Z"),
            href: "#",
        },
        promo: {
            enabled: true,
            title: promoTitle,
            image: media("/img/home-banner/1.png"),
            imageAlt: promoTitle,
            href: l("#", "#"),
        },
        allPosts: {
            label: l("More from our team", "المزيد من فريقنا"),
            title: l("All insights", "جميع الرؤى"),
            pageSize: 6,
            emptyMessage: l("No articles available.", "لا توجد مقالات متاحة."),
        },
        seo,
    },
    detail: {
        banner: {
            ...banner,
            insightsLabel: l("Insights", "الرؤى"),
            currentLabel: l("Article Details", "تفاصيل المقال"),
        },
        heading: { ...heading, description: l() },
        sidebarCta: {
            enabled: true,
            badge: l("Free quote", "عرض سعر مجاني"),
            title: promoTitle,
            text: l("Talk to our team for a free site visit and quote anywhere in the UAE.", "تواصل مع فريقنا للحصول على زيارة ميدانية وعرض سعر مجاني في أي مكان في الإمارات."),
            button: link("Get a Free Quote", "احصل على عرض سعر مجاني", "/contact"),
            image: media("/img/breadcrumb/1.png"),
        },
        sidebarCount: 4,
        seoSuffix: l(" | ALTHARWANEYA INTERIOR SOLUTIONS", " | الثروانية للحلول الداخلية"),
    },
    labels: {
        readTime: l("{minutes} min read", "{minutes} دقائق قراءة"),
        tagsLabel: l("Tags:", "الوسوم:"),
        writtenByLabel: l("Written by", "بقلم"),
        backToAllLabel: l("Back to all blogs", "العودة إلى جميع المقالات"),
        otherBlogsTitle: l("Other blogs", "مقالات أخرى"),
        viewAllLabel: l("View all", "عرض الكل"),
        readMoreLabel: l("Read more", "اقرأ المزيد"),
    },
};
const categories = [
    l("Press release", "بيان صحفي"),
    l("Company news", "أخبار الشركة"),
    l("Facts", "حقائق"),
    l("Insights", "رؤى"),
    l("Team", "الفريق"),
    l("Training", "التدريب"),
];
const rows = [
    {
        category: 0,
        title: l("We were named among the most trusted facilities partners", "تم اختيارنا ضمن أكثر شركاء إدارة المرافق موثوقية"),
        summary: l("Recognition follows a year of integrated security and FM mandates across offices and multiple markets.", "يأتي هذا التكريم بعد عام من مهام الأمن وإدارة المرافق المتكاملة عبر المكاتب والأسواق المتعددة."),
        date: "2026-08-27",
        minutes: 3,
        slot: "featured",
        image: "/img/home-banner/1.png",
    },
    {
        category: 1,
        title: l("Command centre rollout", "إطلاق مركز القيادة"),
        summary: l("Our command centre rollout extends AI-verified alarm response to 40 additional client sites.", "يوسع إطلاق مركز القيادة الاستجابة للإنذارات المتحقق منها بالذكاء الاصطناعي إلى 40 موقعاً إضافياً للعملاء."),
        date: "2026-08-27",
        minutes: 3,
        slot: "small",
        tone: "navy",
    },
    {
        category: 2,
        title: l("Did you know?", "هل تعلم؟"),
        summary: l("We manage millions of square feet of estate, with a workforce entirely on our own payroll.", "ندير ملايين الأقدام المربعة من العقارات بفريق عمل موظف لدينا بالكامل."),
        date: "2026-08-27",
        minutes: 3,
        slot: "small",
        tone: "slate",
    },
    {
        category: 3,
        title: l("How AI-verified alarms cut false call-outs by half", "كيف خفضت الإنذارات المتحقق منها بالذكاء الاصطناعي الاستدعاءات الخاطئة إلى النصف"),
        summary: l("A look at the workflow behind faster, more accurate responses across client sites.", "نظرة على سير العمل الذي يتيح استجابات أسرع وأكثر دقة في مواقع العملاء."),
        date: "2026-08-20",
        minutes: 4,
    },
    {
        category: 4,
        title: l("Meet the night shift officers keeping sites safe", "تعرف على موظفي المناوبة الليلية الذين يحافظون على أمان المواقع"),
        summary: l("Stories from the people who start work when everyone else is heading home.", "قصص من الأشخاص الذين يبدأون العمل عندما يتجه الآخرون إلى منازلهم."),
        date: "2026-08-12",
        minutes: 5,
    },
    {
        category: 5,
        title: l("Inside our new officer training academy", "داخل أكاديمية تدريب الموظفين الجديدة"),
        summary: l("How we prepare new joiners with hands-on drills, first aid and customer service.", "كيف نهيئ الموظفين الجدد بالتدريبات العملية والإسعافات الأولية وخدمة العملاء."),
        date: "2026-08-05",
        minutes: 3,
    },
    {
        category: 0,
        title: l("Expanding into three new cities this year", "التوسع إلى ثلاث مدن جديدة هذا العام"),
        summary: l("New regional offices will bring local teams closer to the clients they serve.", "ستقرب المكاتب الإقليمية الجديدة الفرق المحلية من العملاء الذين تخدمهم."),
        date: "2026-07-28",
        minutes: 2,
    },
    {
        category: 3,
        title: l("Five habits of well-run facility teams", "خمس عادات لفرق إدارة المرافق الناجحة"),
        summary: l("Simple practices that keep buildings safe, clean and running smoothly.", "ممارسات بسيطة تحافظ على سلامة المباني ونظافتها وسلاسة تشغيلها."),
        date: "2026-07-18",
        minutes: 6,
    },
    {
        category: 1,
        title: l("Sustainability goals for the year ahead", "أهداف الاستدامة للعام المقبل"),
        summary: l("Our plan to cut energy use and waste across the sites we manage.", "خطتنا لتقليل استهلاك الطاقة والنفايات في المواقع التي نديرها."),
        date: "2026-07-09",
        minutes: 4,
    },
    {
        category: 0,
        title: l("The Benefits of Operable Wall Systems in Modern Commercial Spaces", "فوائد أنظمة الجدران المتحركة في المساحات التجارية الحديثة"),
        summary: l("Modern businesses require flexible environments that can adapt to changing needs.", "تحتاج الشركات الحديثة إلى بيئات مرنة تتكيف مع الاحتياجات المتغيرة."),
        date: "2026-11-27",
        minutes: 3,
        home: true,
        featured: true,
        image: "/img/blog/1.webp",
    },
    {
        category: 1,
        title: l("How Acoustic Partitions Improve Workplace Productivity", "كيف تحسن القواطع الصوتية إنتاجية مكان العمل"),
        summary: l("Noise is one of the biggest distractions in modern workplaces. Acoustic partition systems help reduce sound.", "الضوضاء من أكبر مصادر التشتيت في أماكن العمل الحديثة. تساعد أنظمة القواطع الصوتية على تقليل الصوت."),
        date: "2026-08-27",
        minutes: 3,
        home: true,
    },
    {
        category: 2,
        title: l("Top Interior Design Trends Transforming Commercial Spaces", "أبرز اتجاهات التصميم الداخلي التي تحول المساحات التجارية"),
        summary: l("From sustainable materials to flexible layouts and smart technology integration, commercial interior design is evolving.", "يتطور التصميم الداخلي التجاري من المواد المستدامة إلى المخططات المرنة ودمج التقنيات الذكية."),
        date: "2026-08-27",
        minutes: 3,
        home: true,
    },
    {
        category: 3,
        title: l("How Changing Your Thinking Can Change Your Life", "كيف يمكن لتغيير تفكيرك أن يغير حياتك"),
        summary: l("A fresh perspective on design, work and the spaces we create.", "نظرة جديدة إلى التصميم والعمل والمساحات التي ننشئها."),
        date: "2026-12-11",
        minutes: 3,
        home: true,
        image: "/img/blog/2.webp",
    },
];
const fullBody = {
    lead: l("Recognition follows a year of integrated security and facilities management mandates across offices and multiple markets. Our teams worked around the clock to keep client sites safe, clean and running smoothly.", "يأتي التكريم بعد عام من مهام الأمن وإدارة المرافق المتكاملة عبر المكاتب والأسواق المتعددة. عملت فرقنا على مدار الساعة للحفاظ على سلامة مواقع العملاء ونظافتها وسلاسة تشغيلها."),
    quote: {
        text: l("Behind every quiet shift is a team that showed up early. This recognition belongs to every officer and engineer on our sites.", "خلف كل مناوبة هادئة فريق حضر مبكراً. هذا التكريم لكل موظف ومهندس في مواقعنا."),
        by: l("Managing Director", "المدير العام"),
    },
    paragraphs: [
        l("The award reflects consistent service quality, fast response times and a workforce that is fully trained and entirely on our own payroll. Clients highlighted our reliability and the way our teams communicate on site.", "تعكس الجائزة جودة الخدمة المستمرة وسرعة الاستجابة وفريق العمل المدرب والموظف لدينا بالكامل. أشاد العملاء بموثوقيتنا وطريقة تواصل فرقنا في المواقع."),
        l("We will keep investing in training, technology and people so that every site we manage gets the same standard of care, whether it is a single office or a large estate.", "سنواصل الاستثمار في التدريب والتكنولوجيا والأفراد لضمان حصول كل موقع نديره على المستوى نفسه من الرعاية، سواء كان مكتباً واحداً أو عقاراً كبيراً."),
    ],
};
async function main() {
    const uri = process.env.MONGODB_URI;
    if (!uri)
        throw new Error("MONGODB_URI missing");
    await mongoose_1.default.connect(uri);
    try {
        await model_1.InsightsContent.init();
        await model_1.InsightCategory.init();
        await model_1.Insight.init();
        if (!(await model_1.InsightsContent.exists({ singleton: content.singleton })))
            await model_1.InsightsContent.create(content);
        const ids = [];
        for (const [order, name] of categories.entries()) {
            const s = l(slug(name.en), slug(name.ar));
            const existing = await model_1.InsightCategory.findOne({
                $or: [{ "slug.en": s.en }, { "name.en": name.en }],
            });
            ids.push((existing ??
                (await model_1.InsightCategory.create({ name, slug: s, order, active: true })))._id);
        }
        let inserted = 0;
        for (const [order, r] of rows.entries()) {
            const s = l(slug(r.title.en), slug(r.title.ar));
            if (await model_1.Insight.exists({
                $or: [{ "slug.en": s.en }, { "title.en": r.title.en }],
            }))
                continue;
            const slot = r.slot ?? "none";
            const featuredTaken = slot === "featured" &&
                (await model_1.Insight.exists({ "placement.slot": "featured" }));
            const smallTaken = slot === "small" &&
                (await model_1.Insight.countDocuments({ "placement.slot": "small" })) >= 2;
            const homeTaken = r.featured &&
                (await model_1.Insight.exists({ "placement.homeFeatured": true }));
            await model_1.Insight.create({
                category: ids[r.category],
                title: r.title,
                slug: s,
                summary: r.summary,
                body: order === 0
                    ? fullBody
                    : {
                        lead: r.summary,
                        quote: { text: l(), by: l() },
                        paragraphs: [],
                    },
                tags: order === 0
                    ? [
                        l("Security", "الأمن"),
                        l("Facilities", "المرافق"),
                        l("Awards", "الجوائز"),
                        categories[1],
                    ]
                    : [],
                author: {
                    name: l("Admin", "المشرف"),
                    role: l("Editorial team", "فريق التحرير"),
                    bio: l("Sharing news, milestones and stories from the teams keeping our client sites safe every day.", "نشارك الأخبار والإنجازات وقصص الفرق التي تحافظ على سلامة مواقع عملائنا يومياً."),
                    avatar: media(),
                },
                cardImage: media(r.image ?? (r.home ? "" : "/img/home-banner/1.png")),
                coverImage: media(r.image && r.home ? r.image : "/img/blog/1.webp"),
                coverAlt: r.title,
                publishedAt: new Date(r.date + "T00:00:00Z"),
                readTimeMinutes: r.minutes,
                status: "published",
                order,
                placement: {
                    slot: featuredTaken || smallTaken ? "none" : slot,
                    tone: r.tone ?? "navy",
                    slotOrder: order,
                    showOnHome: !!r.home,
                    homeFeatured: !!r.featured && !homeTaken,
                    homeOrder: r.home ? order - 9 : 0,
                },
                relatedInsights: [],
                seo: {
                    metaTitle: r.title,
                    metaDescription: r.summary,
                    ogTitle: r.title,
                    ogDescription: r.summary,
                    ogImage: media(),
                },
            });
            inserted++;
        }
        console.log(`Insights seed complete: ${inserted} new articles; existing records preserved.`);
    }
    finally {
        await mongoose_1.default.disconnect();
    }
}
main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
