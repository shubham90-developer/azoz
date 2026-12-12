"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeDefaultHomeAbout = exports.makeAboutSections = void 0;
const t = (en, ar) => ({ en, ar });
const noMedia = (url = "") => ({ url, publicId: "" });
// Text that was hardcoded on the /about page (Arabic is a draft, please review)
const makeAboutSections = () => ({
    seo: {
        title: "About Us",
        description: "Learn about MultiServices: integrated security, facility management and maintenance services for safer, cleaner and better-managed sites.",
    },
    breadcrumb: {
        eyebrow: t("ALTHARWANEYA INTERIOR SOLUTIONS", "الثروانية للحلول الداخلية"),
        title: t("One Partner for Elegant, Functional &", "شريك واحد لمساحات داخلية أنيقة وعملية"),
        accent: t("Inspiring Interior Spaces.", "وملهمة."),
        homeLabel: t("Home", "الرئيسية"),
        currentLabel: t("About Us", "من نحن"),
        image: noMedia("/img/breadcrumb/1.png"),
    },
    overview: {
        badge: t("Company Overview", "نبذة عن الشركة"),
        title: t("Transforming Spaces With Innovative Partition Solutions", "نحوّل المساحات بحلول فواصل مبتكرة"),
        description: t("ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE delivers advanced operable wall systems, movable partitions, and acoustic sliding folding wall solutions.", "تقدم الثروانية للحلول الداخلية – عزوز للجدران المتحركة في الإمارات أنظمة جدران متحركة متطورة وفواصل متنقلة وحلول جدران منزلقة قابلة للطي وعازلة للصوت."),
        cards: [
            {
                title: t("What We Do", "ماذا نقدم"),
                text: t("We provide advanced operable wall systems and movable partition solutions designed to create flexible, functional, and modern interior spaces.", "نوفر أنظمة جدران متحركة وفواصل متنقلة لإنشاء مساحات داخلية مرنة وعملية وعصرية."),
            },
            {
                title: t("Operable Wall Systems", "أنظمة الجدران المتحركة"),
                text: t("Our high-quality operable wall systems offer smooth operation, flexible space division, and excellent acoustic performance for different environments.", "توفر أنظمتنا عالية الجودة تشغيلاً سلساً وتقسيماً مرناً للمساحات وأداءً صوتياً ممتازاً."),
            },
            {
                title: t("Acoustic Sliding Partitions", "فواصل منزلقة عازلة للصوت"),
                text: t("Our acoustic sliding and folding partitions help reduce noise, improve privacy, and provide efficient space management for commercial interiors.", "تساعد فواصلنا المنزلقة والقابلة للطي على تقليل الضوضاء وتعزيز الخصوصية وإدارة المساحات بكفاءة."),
            },
            {
                title: t("Where We Serve", "أين نعمل"),
                text: t("We serve offices, hotels, conference rooms, educational institutions, commercial buildings, and hospitality spaces across the UAE and GCC region.", "نخدم المكاتب والفنادق وقاعات المؤتمرات والمؤسسات التعليمية والمباني التجارية ومرافق الضيافة في الإمارات ودول الخليج."),
            },
        ],
    },
    values: {
        badge: t("Our Core Values", "قيمنا الأساسية"),
        title: t("The Values That Shape Every Space We Create", "القيم التي تشكّل كل مساحة نصممها"),
        items: [
            {
                icon: "award",
                title: t("Quality", "الجودة"),
                text: t("We deliver premium operable wall systems and movable partitions using quality materials and reliable components.", "نقدم أنظمة وفواصل متميزة بمواد عالية الجودة ومكونات موثوقة."),
            },
            {
                icon: "shield",
                title: t("Integrity", "النزاهة"),
                text: t("We believe in honest communication, transparent processes, and building long-term relationships with every client.", "نؤمن بالتواصل الصادق والإجراءات الشفافة وبناء علاقات طويلة الأمد مع كل عميل."),
            },
            {
                icon: "lightbulb",
                title: t("Innovation", "الابتكار"),
                text: t("We embrace modern partition technologies and innovative designs to create smarter, more flexible interior spaces.", "نعتمد تقنيات وتصاميم حديثة لإنشاء مساحات أذكى وأكثر مرونة."),
            },
            {
                icon: "hand",
                title: t("Precision", "الدقة"),
                text: t("Every partition solution is carefully planned, measured, and installed to ensure smooth operation and a perfect fit.", "نخطط ونقيس ونركّب كل حل بعناية لضمان تشغيل سلس وملاءمة تامة."),
            },
            {
                icon: "heart",
                title: t("Customer Focus", "التركيز على العميل"),
                text: t("We understand each project's unique requirements and provide tailored solutions that meet client expectations.", "نفهم متطلبات كل مشروع ونقدم حلولاً مخصصة تلبي توقعات العملاء."),
            },
            {
                icon: "flame",
                title: t("Excellence", "التميز"),
                text: t("We strive for excellence in every stage, from product selection and technical planning to installation and support.", "نسعى للتميز في كل مرحلة من اختيار المنتج والتخطيط إلى التركيب والدعم."),
            },
            {
                icon: "shield",
                title: t("Reliability", "الموثوقية"),
                text: t("Our solutions are designed for durability, functionality, and dependable performance in demanding environments.", "حلولنا مصممة للمتانة والأداء الموثوق في البيئات الصعبة."),
            },
            {
                icon: "arrows",
                title: t("Flexibility", "المرونة"),
                text: t("We create adaptable spaces with movable and acoustic partition systems that make every area more versatile.", "ننشئ مساحات قابلة للتكيف بفواصل متحركة وعازلة للصوت."),
            },
        ],
    },
    team: {
        badge: t("Our Expert Team", "فريق الخبراء"),
        title: t("The Experts Behind Innovative Interior Partition Solutions", "الخبراء وراء حلول الفواصل الداخلية المبتكرة"),
        description: t("Our experienced team combines technical expertise, precision engineering, and industry knowledge to deliver high-quality operable wall systems, movable partitions, and acoustic solutions across the UAE and GCC.", "يجمع فريقنا بين الخبرة الفنية والهندسة الدقيقة والمعرفة بالقطاع لتقديم أنظمة وحلول عالية الجودة في الإمارات ودول الخليج."),
        members: [
            {
                key: "m1",
                name: t("Shakeel Nasiruddin Khan", "شكيل نصير الدين خان"),
                role: t("Chief Executive Officer", "الرئيس التنفيذي"),
                photo: noMedia("/img/team/1.webp"),
                linkedin: "",
                email: "",
            },
            {
                key: "m2",
                name: t("SHAM", "شام"),
                role: t("Marketing Manager", "مدير التسويق"),
                photo: noMedia("/img/team/2.webp"),
                linkedin: "",
                email: "",
            },
        ],
    },
});
exports.makeAboutSections = makeAboutSections;
const makeDefaultHomeAbout = () => ({
    ...(0, exports.makeAboutSections)(),
    badge: { en: "About Us", ar: "من نحن" },
    title: {
        en: "We offer you professional Interior design",
        ar: "نقدم لكم تصميماً داخلياً احترافياً",
    },
    paragraphs: [
        {
            en: "Our solutions serve a wide range of sectors including hotels, conference centers, banquet halls, wedding halls, educational institutions, corporate offices, restaurants, exhibition centers, auditoriums, multi-purpose halls, and commercial facilities requiring flexible and adaptable space management solutions.",
            ar: "تخدم حلولنا مجموعة واسعة من القطاعات، ومنها الفنادق ومراكز المؤتمرات وقاعات الولائم وقاعات الأفراح والمؤسسات التعليمية والمكاتب المؤسسية والمطاعم ومراكز المعارض والقاعات متعددة الأغراض والمرافق التجارية التي تتطلب حلول إدارة مساحات مرنة وقابلة للتكيف.",
        },
        {
            en: "Our product range focuses exclusively on Type 100 and Type 110 Operable Wall Systems, engineered to deliver exceptional performance with acoustic ratings up to STC 55dB, superior durability, smooth operation, and customizable finishes. These systems are ideal for projects requiring privacy, sound control, and flexible room configurations.",
            ar: "تركز مجموعة منتجاتنا حصراً على أنظمة الجدران القابلة للتشغيل من النوع 100 والنوع 110، المصممة لتقديم أداء استثنائي بتصنيفات عزل صوتي تصل إلى STC 55dB، ومتانة عالية، وتشغيل سلس، وتشطيبات قابلة للتخصيص. هذه الأنظمة مثالية للمشاريع التي تتطلب الخصوصية والتحكم في الصوت وتهيئة الغرف المرنة.",
        },
        {
            en: "Whether creating multi-functional conference spaces, dividing banquet halls, or optimizing office environments, our advanced systems help clients achieve seamless space transformation without permanent construction.",
            ar: "سواء كنتم تنشئون مساحات مؤتمرات متعددة الوظائف، أو تقسّمون قاعات الولائم، أو تحسّنون بيئات المكاتب، تساعد أنظمتنا المتقدمة العملاء على تحقيق تحوّل سلس في المساحات دون الحاجة إلى أعمال إنشائية دائمة.",
        },
    ],
    chips: [
        { en: "Verified staff", ar: "موظفون معتمدون" },
        { en: "Trained teams", ar: "فرق مدرّبة" },
        { en: "24/7 support", ar: "دعم على مدار الساعة" },
        { en: "Free site survey", ar: "معاينة موقع مجانية" },
    ],
    experience: {
        value: { en: "31+", ar: "31+" },
        label: { en: "Years of experience", ar: "سنة من الخبرة" },
    },
    primaryButton: {
        label: { en: "Read More", ar: "اقرأ المزيد" },
        href: "/about",
    },
    secondaryButton: {
        label: { en: "Talk to Us", ar: "تواصل معنا" },
        href: "/contact",
    },
    images: [
        {
            // empty url: the frontend shows its bundled image until one is uploaded
            image: { url: "", publicId: "" },
            alt: { en: "Our team at work", ar: "فريقنا أثناء العمل" },
        },
        {
            image: { url: "", publicId: "" },
            alt: { en: "Operable wall installation", ar: "تركيب جدار قابل للتشغيل" },
        },
    ],
});
exports.makeDefaultHomeAbout = makeDefaultHomeAbout;
