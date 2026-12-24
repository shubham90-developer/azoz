/**
 * AZOZ frontend content seeder + safe Arabic backfill for existing records.
 *
 * Place in backend/scripts/seedFrontendContentArabic.ts and run from backend/:
 *   npx tsx scripts/seedFrontendContentArabic.ts --dry-run  (offline validation)
 *   npx tsx scripts/seedFrontendContentArabic.ts --preview  (DB read only)
 *   npx tsx scripts/seedFrontendContentArabic.ts            (backfill existing)
 *   npx tsx scripts/seedFrontendContentArabic.ts --insert-missing
 *     (also insert missing original seed records, keeping their draft status)
 *
 * Only empty Arabic fields with known English content are updated. Existing
 * translations, English, images, status, order, and other admin edits survive.
 * No deletes, no replacement of arrays, no publication status changes.
 * Terms & Conditions requires genuine source content from the site owner.
 */
import "dotenv/config";
import mongoose, { type Model, type QueryFilter } from "mongoose";
import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { WhyChooseUs } from "../modules/why-choose-us/model";
import type { WhyChooseUsData } from "../modules/why-choose-us/interface";
import { AppointmentBanner } from "../modules/appointment-banner/model";
import type { AppointmentBannerData } from "../modules/appointment-banner/interface";
import { PrivacyPolicy } from "../modules/privacy-policy/model";
import type { PrivacyPolicyData } from "../modules/privacy-policy/interface";
import { TermsAndConditions } from "../modules/terms-and-conditions/model";
import type { TermsAndConditionsData } from "../modules/terms-and-conditions/interface";
import { GlobalFootprint } from "../modules/global-footprint/model";
import type { GlobalFootprintData } from "../modules/global-footprint/interface";
import { ServiceArea } from "../modules/service-areas/model";
import type { ServiceAreaData } from "../modules/service-areas/interface";
import { Industry } from "../modules/industries/model";
import type { IndustryData } from "../modules/industries/interface";
import { Career } from "../modules/careers/model";
import type { CareerData } from "../modules/careers/interface";
import { GalleryItem } from "../modules/gallery/model";
import type { GalleryItemData } from "../modules/gallery/interface";
import { Testimonial } from "../modules/testimonials/model";
import type { TestimonialData } from "../modules/testimonials/interface";
import { Service } from "../modules/services/model";

const whyChooseUs: WhyChooseUsData = {
  title: {
    en: "A Behind-the-Scenes Look at Our Agency",
    ar: "نظرة من الداخل على وكالتنا",
  },
  paragraphs: [
    {
      en: "ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE is one of the leading providers of Operable Wall Systems, Movable Partitions, and Acoustic Sliding Folding Partition Solutions across the UAE and GCC region. Backed by over 20 years of international expertise from AZOZ Operable Wall, we deliver innovative Flexible Space Management Solutions for hotels, banquet halls, conference rooms, offices, educational institutions, and commercial interiors.",
      ar: "تعد ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE من الشركات الرائدة في توفير أنظمة الجدران المتحركة، والقواطع القابلة للإزاحة، وحلول القواطع الصوتية المنزلقة والمطوية في الإمارات ودول مجلس التعاون الخليجي. وبفضل أكثر من 20 عاما من الخبرة الدولية من AZOZ Operable Wall، نقدم حلول إدارة مساحات مرنة ومبتكرة للفنادق وقاعات الولائم وغرف الاجتماعات والمكاتب والمؤسسات التعليمية والمساحات التجارية.",
    },
    {
      en: "Our premium Acoustic Operable Wall Systems are engineered for Maximum Space Flexibility, Superior Sound Insulation, Seamless Operation, and Modern Architectural Integration. Combining advanced engineering, durable materials, and customized solutions, we create intelligent multifunctional spaces designed for performance, efficiency, and long-term reliability across the UAE market.",
      ar: "صُممت أنظمة الجدران الصوتية المتحركة المتميزة لدينا لتوفير أقصى مرونة في المساحات، وعزل صوتي فائق، وتشغيل سلس، وتكامل معماري عصري. نجمع بين الهندسة المتقدمة والمواد المتينة والحلول المخصصة لنصمم مساحات متعددة الوظائف تتميز بالأداء والكفاءة والموثوقية على المدى الطويل في السوق الإماراتي.",
    },
  ],
  features: [
    {
      en: "Engineering Excellence & Custom Design",
      ar: "التميز الهندسي والتصميم المخصص",
    },
    {
      en: "Flexible Space Management Solutions",
      ar: "حلول إدارة المساحات المرنة",
    },
    {
      en: "Advanced Operable Wall Systems",
      ar: "أنظمة الجدران المتحركة المتقدمة",
    },
    {
      en: "High STC Acoustic Performance",
      ar: "أداء عزل صوتي عالٍ (STC)",
    },
  ],
  image: {
    url: "/img/home-banner/6.png",
    publicId: "",
  },
};

const appointmentBanner: AppointmentBannerData = {
  title: {
    en: "Altharwaneya Interior Solutions – AZOZ Operable Walls UAE",
    ar: "الثروانية للحلول الداخلية – عزوز للجدران المتحركة في الإمارات",
  },
  description: {
    en: "Advanced operable walls, movable partitions and acoustic sliding folding wall solutions across the UAE & GCC.",
    ar: "حلول متطورة للجدران المتحركة والفواصل المتنقلة والجدران المنزلقة القابلة للطي والعازلة للصوت في الإمارات ودول الخليج.",
  },
  image: {
    url: "/img/breadcrumb/1.png",
    publicId: "",
  },
};

const privacyPolicy: PrivacyPolicyData = {
  description: {
    en: "What we collect, why we collect it, and the choices you have, in plain language.",
    ar: "ما نجمعه من معلومات، ولماذا نجمعها، والخيارات المتاحة لك، بلغة واضحة وبسيطة.",
  },
  lastUpdated: "2026-11-23",
  sections: [
    {
      id: "collect",
      title: {
        en: "Information we collect",
        ar: "المعلومات التي نجمعها",
      },
      text: {
        en: "Account details (name, email), usage data (pages visited, device, browser) and anything you send to support.",
        ar: "بيانات الحساب (الاسم والبريد الإلكتروني)، وبيانات الاستخدام (الصفحات التي تمت زيارتها والجهاز والمتصفح)، وأي معلومات ترسلها إلى فريق الدعم.",
      },
    },
    {
      id: "use",
      title: {
        en: "How we use it",
        ar: "كيفية استخدام المعلومات",
      },
      text: {
        en: "To run and improve the service, send account and security notices, prevent fraud and meet legal obligations.",
        ar: "لتشغيل الخدمة وتحسينها، وإرسال الإشعارات المتعلقة بالحساب والأمان، ومنع الاحتيال والوفاء بالالتزامات القانونية.",
      },
    },
    {
      id: "sharing",
      title: {
        en: "Who we share it with",
        ar: "الجهات التي نشارك المعلومات معها",
      },
      text: {
        en: "Only trusted providers (hosting, analytics, payments) who must protect it, or when the law requires. We never sell it.",
        ar: "فقط مع مزودي الخدمات الموثوق بهم (الاستضافة والتحليلات والمدفوعات) الملزمين بحمايتها، أو عندما يقتضي القانون ذلك. ولا نبيع معلوماتك أبداً.",
      },
    },
    {
      id: "cookies",
      title: {
        en: "Cookies",
        ar: "ملفات تعريف الارتباط",
      },
      text: {
        en: "We use cookies to keep you signed in and understand usage. You can block or delete them in your browser settings.",
        ar: "نستخدم ملفات تعريف الارتباط لإبقائك مسجلاً للدخول وفهم كيفية استخدام الخدمة. ويمكنك حظرها أو حذفها من إعدادات متصفحك.",
      },
    },
    {
      id: "retention",
      title: {
        en: "How long we keep it",
        ar: "مدة الاحتفاظ بالمعلومات",
      },
      text: {
        en: "While your account is active. After deletion, data is removed within 30 days unless the law requires otherwise.",
        ar: "طوال فترة نشاط حسابك. بعد حذف الحساب، تُحذف البيانات خلال 30 يوماً ما لم يقتضِ القانون خلاف ذلك.",
      },
    },
    {
      id: "rights",
      title: {
        en: "Your rights",
        ar: "حقوقك",
      },
      text: {
        en: "You can access, correct, export or delete your data, and withdraw consent at any time.",
        ar: "يمكنك الوصول إلى بياناتك أو تصحيحها أو تصديرها أو حذفها، وسحب موافقتك في أي وقت.",
      },
    },
  ],
};

// The previous Terms component copied the privacy policy; do not publish it twice.
const termsAndConditions: TermsAndConditionsData = {
  description: {
    en: "",
    ar: "",
  },
  lastUpdated: "",
  sections: [],
};

const globalFootprint: GlobalFootprintData[] = [
  {
    slug: "uae-abu-dhabi",
    order: 0,
    isActive: true,
    country: {
      en: "UAE",
      ar: "الإمارات",
    },
    city: {
      en: "Al Khalidiyah, Abu Dhabi, UAE",
      ar: "الخالدية، أبوظبي، الإمارات",
    },
    officeType: {
      en: "Headquarters",
      ar: "المقر الرئيسي",
    },
    officeName: {
      en: "AlTharwaneya Interior Solutions - Azoz Operable Wall UAE",
      ar: "الثروانية للحلول الداخلية – عزوز للجدران المتحركة في الإمارات",
    },
    address: {
      en: "M-02 - Building #19 - opp. Khalifa Bin Shakhbout Street, Seashell Building - Al Khalidiyah - W9 - Abu Dhabi",
      ar: "مكتب M-02 - مبنى 19 - مقابل شارع خليفة بن شخبوط، مبنى سي شل - الخالدية - أبوظبي",
    },
    description: {
      en: "Our headquarters in Abu Dhabi, delivering operable walls, acoustic solutions and space management services across the UAE.",
      ar: "مقرنا الرئيسي في أبوظبي، نقدم الجدران المتحركة والحلول الصوتية وخدمات إدارة المساحات في أنحاء الإمارات.",
    },
    latitude: 24.4686,
    longitude: 54.3517,
    image: {
      url: "/img/home-banner/5.png",
      publicId: "",
    },
  },
];

const serviceAreas: ServiceAreaData[] = [
  {
    slug: "operable-wall-abu-dhabi",
    order: 0,
    isActive: true,
    title: {
      en: "Operable Wall Abu Dhabi",
      ar: "الجدران المتحركة في أبوظبي",
    },
    description: {
      en: "Advanced operable wall systems in Abu Dhabi for hotels, offices, and commercial spaces.",
      ar: "أنظمة متطورة للجدران المتحركة في أبوظبي للفنادق والمكاتب والمساحات التجارية.",
    },
    image: {
      url: "/img/services/s1.webp",
      publicId: "",
    },
  },
  {
    slug: "operable-wall-dubai",
    order: 1,
    isActive: true,
    title: {
      en: "Operable Wall Dubai",
      ar: "الجدران المتحركة في دبي",
    },
    description: {
      en: "Smart operable wall installations in Dubai for modern space management needs.",
      ar: "تركيبات ذكية للجدران المتحركة في دبي لتلبية احتياجات إدارة المساحات الحديثة.",
    },
    image: {
      url: "/img/services/s2.webp",
      publicId: "",
    },
  },
  {
    slug: "operable-wall-sharjah",
    order: 2,
    isActive: true,
    title: {
      en: "Operable Wall Sharjah",
      ar: "الجدران المتحركة في الشارقة",
    },
    description: {
      en: "Flexible and acoustic operable wall solutions tailored for Sharjah businesses.",
      ar: "حلول مرنة وعازلة للصوت للجدران المتحركة مصممة خصيصاً للشركات في الشارقة.",
    },
    image: {
      url: "/img/services/s3.webp",
      publicId: "",
    },
  },
  {
    slug: "operable-wall-ajman",
    order: 3,
    isActive: true,
    title: {
      en: "Operable Wall Ajman",
      ar: "الجدران المتحركة في عجمان",
    },
    description: {
      en: "Premium operable wall solutions in Ajman, delivering flexible space management and acoustic performance.",
      ar: "حلول متميزة للجدران المتحركة في عجمان، توفر إدارة مرنة للمساحات وأداءً متميزاً في العزل الصوتي.",
    },
    image: {
      url: "/img/services/s4.webp",
      publicId: "",
    },
  },
  {
    slug: "operable-wall-ras-al-khaimah",
    order: 4,
    isActive: true,
    title: {
      en: "Operable Wall Ras Al Khaimah",
      ar: "الجدران المتحركة في رأس الخيمة",
    },
    description: {
      en: "Premium operable wall solutions in Ras Al Khaimah, offering flexible space management and acoustic privacy.",
      ar: "حلول متميزة للجدران المتحركة في رأس الخيمة، توفر إدارة مرنة للمساحات وخصوصية صوتية.",
    },
    image: {
      url: "/img/services/s5.webp",
      publicId: "",
    },
  },
  {
    slug: "operable-wall-fujairah",
    order: 5,
    isActive: true,
    title: {
      en: "Operable Wall Fujairah",
      ar: "الجدران المتحركة في الفجيرة",
    },
    description: {
      en: "Premium operable wall solutions in Fujairah, delivering flexible space management and acoustic performance.",
      ar: "حلول متميزة للجدران المتحركة في الفجيرة، توفر إدارة مرنة للمساحات وأداءً متميزاً في العزل الصوتي.",
    },
    image: {
      url: "/img/services/s6.webp",
      publicId: "",
    },
  },
  {
    slug: "operable-wall-al-ain",
    order: 6,
    isActive: true,
    title: {
      en: "Operable Wall Al Ain",
      ar: "الجدران المتحركة في العين",
    },
    description: {
      en: "Premium operable wall solutions in Al Ain, providing flexible space management and acoustic privacy.",
      ar: "حلول متميزة للجدران المتحركة في العين، توفر إدارة مرنة للمساحات وخصوصية صوتية.",
    },
    image: {
      url: "/img/services/s7.webp",
      publicId: "",
    },
  },
];

// Original industry list plus its Corporate Offices detail.
// Four matching bundled photos replace broken named paths; the other two are blank.
const industries: IndustryData[] = [
  {
    slug: "corporate-offices",
    order: 0,
    isActive: false,
    title: {
      en: "Corporate Offices",
      ar: "مكاتب الشركات",
    },
    summary: {
      en: "Workspaces that run smoothly",
      ar: "مساحات عمل تعمل بسلاسة",
    },
    description: {
      en: "A clean, secure and well-run office keeps teams productive and clients impressed. We look after the whole workplace so you can focus on business.",
      ar: "يساعد المكتب النظيف والآمن والمنظم جيداً على تعزيز إنتاجية الفرق وترك انطباع إيجابي لدى العملاء. نتولى العناية ببيئة العمل بالكامل لتتمكن من التركيز على أعمالك.",
    },
    needs: [
      {
        en: "Spotless workstations, meeting rooms and reception",
        ar: "محطات عمل وغرف اجتماعات ومناطق استقبال في غاية النظافة",
      },
      {
        en: "Smooth day-to-day maintenance and helpdesk",
        ar: "صيانة يومية سلسة وخدمات مكتب الدعم",
      },
      {
        en: "Visitor and access control at the front desk",
        ar: "إدارة الزوار والتحكم في الدخول عند مكتب الاستقبال",
      },
      {
        en: "Pleasant, green common areas",
        ar: "مساحات مشتركة خضراء ومريحة",
      },
    ],
    serviceIds: [],
    image: {
      url: "/img/industries/2.webp",
      publicId: "",
    },
  },
  {
    slug: "healthcare",
    order: 1,
    isActive: false,
    title: {
      en: "Healthcare",
      ar: "الرعاية الصحية",
    },
    summary: {
      en: "Hospitals & clinics",
      ar: "المستشفيات والعيادات",
    },
    description: {
      en: "",
      ar: "",
    },
    needs: [],
    serviceIds: [],
    image: {
      url: "/img/industries/4.webp",
      publicId: "",
    },
  },
  {
    slug: "education",
    order: 2,
    isActive: false,
    title: {
      en: "Education",
      ar: "التعليم",
    },
    summary: {
      en: "Schools & campuses",
      ar: "المدارس والحُرُم التعليمية",
    },
    description: {
      en: "",
      ar: "",
    },
    needs: [],
    serviceIds: [],
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "manufacturing",
    order: 3,
    isActive: false,
    title: {
      en: "Manufacturing",
      ar: "التصنيع",
    },
    summary: {
      en: "Plants & warehouses",
      ar: "المصانع والمستودعات",
    },
    description: {
      en: "",
      ar: "",
    },
    needs: [],
    serviceIds: [],
    image: {
      url: "/img/industries/5.webp",
      publicId: "",
    },
  },
  {
    slug: "retail-malls",
    order: 4,
    isActive: false,
    title: {
      en: "Retail & Malls",
      ar: "متاجر التجزئة ومراكز التسوق",
    },
    summary: {
      en: "High-footfall spaces",
      ar: "المساحات ذات الإقبال الكبير",
    },
    description: {
      en: "",
      ar: "",
    },
    needs: [],
    serviceIds: [],
    image: {
      url: "/img/industries/6.webp",
      publicId: "",
    },
  },
  {
    slug: "hospitality",
    order: 5,
    isActive: false,
    title: {
      en: "Hospitality",
      ar: "الضيافة",
    },
    summary: {
      en: "Hotels & resorts",
      ar: "الفنادق والمنتجعات",
    },
    description: {
      en: "",
      ar: "",
    },
    needs: [],
    serviceIds: [],
    image: {
      url: "",
      publicId: "",
    },
  },
];

// Duplicate static UI/UX and Marketing cards are deduplicated.
// Senior Architect was a generic detail-page template; all four jobs are drafts.
const careers: CareerData[] = [
  {
    slug: "frontend-developer",
    order: 0,
    isActive: false,
    title: {
      en: "Frontend Developer",
      ar: "مطور واجهات أمامية",
    },
    employmentType: {
      en: "Full-time",
      ar: "دوام كامل",
    },
    location: {
      en: "Pune, India",
      ar: "بونه، الهند",
    },
    summary: {
      en: "Build fast, accessible interfaces with React and TypeScript.",
      ar: "تطوير واجهات سريعة وسهلة الوصول باستخدام React وTypeScript.",
    },
    postedAt: "2026-11-21",
    salary: {
      en: "",
      ar: "",
    },
    vacancies: 0,
    overview: [],
    experience: [],
    requirements: [],
    qualifications: [],
    responsibilities: [],
    image: {
      url: "/img/home-banner/1.webp",
      publicId: "",
    },
  },
  {
    slug: "ui-ux-designer",
    order: 1,
    isActive: false,
    title: {
      en: "UI/UX Designer",
      ar: "مصمم واجهة المستخدم وتجربة المستخدم",
    },
    employmentType: {
      en: "Full-time",
      ar: "دوام كامل",
    },
    location: {
      en: "Remote",
      ar: "عن بُعد",
    },
    summary: {
      en: "Turn complex problems into clear flows and a consistent design system.",
      ar: "تحويل المشكلات المعقدة إلى مسارات استخدام واضحة ونظام تصميم متسق.",
    },
    postedAt: "2026-11-15",
    salary: {
      en: "",
      ar: "",
    },
    vacancies: 0,
    overview: [],
    experience: [],
    requirements: [],
    qualifications: [],
    responsibilities: [],
    image: {
      url: "/img/home-banner/1.webp",
      publicId: "",
    },
  },
  {
    slug: "marketing-intern",
    order: 2,
    isActive: false,
    title: {
      en: "Marketing Intern",
      ar: "متدرب في التسويق",
    },
    employmentType: {
      en: "Internship",
      ar: "تدريب",
    },
    location: {
      en: "Pune, India",
      ar: "بونه، الهند",
    },
    summary: {
      en: "Plan campaigns, write content and track what works.",
      ar: "تخطيط الحملات وكتابة المحتوى ومتابعة النتائج لقياس فعاليتها.",
    },
    postedAt: "2026-11-02",
    salary: {
      en: "",
      ar: "",
    },
    vacancies: 0,
    overview: [],
    experience: [],
    requirements: [],
    qualifications: [],
    responsibilities: [],
    image: {
      url: "/img/home-banner/1.webp",
      publicId: "",
    },
  },
  {
    slug: "senior-architect",
    order: 3,
    isActive: false,
    title: {
      en: "Senior Architect",
      ar: "مهندس معماري أول",
    },
    employmentType: {
      en: "Full Time",
      ar: "دوام كامل",
    },
    location: {
      en: "Not specified",
      ar: "غير محدد",
    },
    summary: {
      en: "Add a short description of the role here: what the person will work on, which team they will join and what a typical week looks like.",
      ar: "أضف هنا وصفاً مختصراً للوظيفة يشمل المهام التي سيتولاها الموظف والفريق الذي سينضم إليه وطبيعة أسبوع العمل المعتاد.",
    },
    postedAt: "",
    salary: {
      en: "Negotiable",
      ar: "قابل للتفاوض",
    },
    vacancies: 5,
    overview: [
      {
        en: "Add a short description of the role here: what the person will work on, which team they will join and what a typical week looks like.",
        ar: "أضف هنا وصفاً مختصراً للوظيفة يشمل المهام التي سيتولاها الموظف والفريق الذي سينضم إليه وطبيعة أسبوع العمل المعتاد.",
      },
      {
        en: "Add more detail here about your company, the kind of projects you handle and how this role contributes to them.",
        ar: "أضف هنا مزيداً من التفاصيل حول شركتك ونوعية المشاريع التي تنفذها وكيف تساهم هذه الوظيفة فيها.",
      },
    ],
    experience: [
      {
        en: "Professional and certified designers",
        ar: "مصممون محترفون ومعتمدون",
      },
      {
        en: "Knowledge of quality materials and finishes",
        ar: "معرفة بالمواد والتشطيبات عالية الجودة",
      },
      {
        en: "Digital project planning and material selection",
        ar: "التخطيط الرقمي للمشاريع واختيار المواد",
      },
      {
        en: "Good computer skills, including Microsoft Office",
        ar: "مهارات جيدة في استخدام الحاسوب، بما في ذلك Microsoft Office",
      },
    ],
    requirements: [
      {
        en: "A degree in architecture or a related field",
        ar: "شهادة جامعية في الهندسة المعمارية أو مجال ذي صلة",
      },
      {
        en: "A strong design portfolio",
        ar: "ملف أعمال تصميمية متميز",
      },
      {
        en: "Clear communication with clients and site teams",
        ar: "التواصل الواضح مع العملاء وفرق العمل في الموقع",
      },
      {
        en: "Ability to manage deadlines across projects",
        ar: "القدرة على إدارة المواعيد النهائية لمشاريع متعددة",
      },
    ],
    qualifications: [],
    responsibilities: [],
    image: {
      url: "",
      publicId: "",
    },
  },
];

// The original 12 gallery photos are missing from the ZIP. Their metadata is retained.
const gallery: GalleryItemData[] = [
  {
    slug: "solid-operable-partition",
    order: 0,
    isActive: false,
    title: {
      en: "Solid operable partition",
      ar: "قاطع متحرك مصمت",
    },
    category: {
      en: "Offices",
      ar: "المكاتب",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "acoustic-sliding-wall",
    order: 1,
    isActive: false,
    title: {
      en: "Acoustic sliding wall",
      ar: "جدار منزلق عازل للصوت",
    },
    category: {
      en: "Hotels",
      ar: "الفنادق",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "conference-room-divider",
    order: 2,
    isActive: false,
    title: {
      en: "Conference room divider",
      ar: "قاطع لغرفة الاجتماعات",
    },
    category: {
      en: "Offices",
      ar: "المكاتب",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "banquet-hall-partition",
    order: 3,
    isActive: false,
    title: {
      en: "Banquet hall partition",
      ar: "قاطع لقاعة الولائم",
    },
    category: {
      en: "Halls",
      ar: "القاعات",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "glass-operable-wall",
    order: 4,
    isActive: false,
    title: {
      en: "Glass operable wall",
      ar: "جدار زجاجي متحرك",
    },
    category: {
      en: "Offices",
      ar: "المكاتب",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "ballroom-walls",
    order: 5,
    isActive: false,
    title: {
      en: "Ballroom walls",
      ar: "جدران قاعات الاحتفالات",
    },
    category: {
      en: "Hotels",
      ar: "الفنادق",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "classroom-divider",
    order: 6,
    isActive: false,
    title: {
      en: "Classroom divider",
      ar: "قاطع للفصول الدراسية",
    },
    category: {
      en: "Schools",
      ar: "المدارس",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "exhibition-hall-walls",
    order: 7,
    isActive: false,
    title: {
      en: "Exhibition hall walls",
      ar: "جدران قاعات المعارض",
    },
    category: {
      en: "Halls",
      ar: "القاعات",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "training-room-partition",
    order: 8,
    isActive: false,
    title: {
      en: "Training room partition",
      ar: "قاطع لغرفة التدريب",
    },
    category: {
      en: "Schools",
      ar: "المدارس",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "meeting-room-wall",
    order: 9,
    isActive: false,
    title: {
      en: "Meeting room wall",
      ar: "جدار لغرفة الاجتماعات",
    },
    category: {
      en: "Offices",
      ar: "المكاتب",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "hotel-function-room",
    order: 10,
    isActive: false,
    title: {
      en: "Hotel function room",
      ar: "قاعة مناسبات فندقية",
    },
    category: {
      en: "Hotels",
      ar: "الفنادق",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
  {
    slug: "community-hall-divider",
    order: 11,
    isActive: false,
    title: {
      en: "Community hall divider",
      ar: "قاطع لقاعة مجتمعية",
    },
    category: {
      en: "Halls",
      ar: "القاعات",
    },
    image: {
      url: "",
      publicId: "",
    },
  },
];

// These are the exact frontend sample cards, not actual customer testimonials.
// Do not publish before replacing them with real reviews.
const testimonials: TestimonialData[] = [
  {
    slug: "placeholder-review-1",
    clientName: {
      en: "Client Name",
      ar: "اسم العميل",
    },
    company: {
      en: "Company",
      ar: "الشركة",
    },
    role: {
      en: "",
      ar: "",
    },
    city: {
      en: "City",
      ar: "المدينة",
    },
    quote: {
      en: "Add a real client review here.",
      ar: "أضف هنا تقييماً حقيقياً من أحد العملاء.",
    },
    rating: 5,
    order: 0,
    isActive: false,
  },
  {
    slug: "placeholder-review-2",
    clientName: {
      en: "Client Name",
      ar: "اسم العميل",
    },
    company: {
      en: "Company",
      ar: "الشركة",
    },
    role: {
      en: "",
      ar: "",
    },
    city: {
      en: "City",
      ar: "المدينة",
    },
    quote: {
      en: "Add a real client review here.",
      ar: "أضف هنا تقييماً حقيقياً من أحد العملاء.",
    },
    rating: 5,
    order: 1,
    isActive: false,
  },
  {
    slug: "placeholder-review-3",
    clientName: {
      en: "Client Name",
      ar: "اسم العميل",
    },
    company: {
      en: "Company",
      ar: "الشركة",
    },
    role: {
      en: "",
      ar: "",
    },
    city: {
      en: "City",
      ar: "المدينة",
    },
    quote: {
      en: "Add a real client review here.",
      ar: "أضف هنا تقييماً حقيقياً من أحد العملاء.",
    },
    rating: 5,
    order: 2,
    isActive: false,
  },
  {
    slug: "placeholder-review-4",
    clientName: {
      en: "Client Name",
      ar: "اسم العميل",
    },
    company: {
      en: "Company",
      ar: "الشركة",
    },
    role: {
      en: "",
      ar: "",
    },
    city: {
      en: "City",
      ar: "المدينة",
    },
    quote: {
      en: "Add a real client review here.",
      ar: "أضف هنا تقييماً حقيقياً من أحد العملاء.",
    },
    rating: 5,
    order: 3,
    isActive: false,
  },
  {
    slug: "placeholder-review-5",
    clientName: {
      en: "Client Name",
      ar: "اسم العميل",
    },
    company: {
      en: "Company",
      ar: "الشركة",
    },
    role: {
      en: "",
      ar: "",
    },
    city: {
      en: "City",
      ar: "المدينة",
    },
    quote: {
      en: "Add a real client review here.",
      ar: "أضف هنا تقييماً حقيقياً من أحد العملاء.",
    },
    rating: 5,
    order: 4,
    isActive: false,
  },
  {
    slug: "placeholder-review-6",
    clientName: {
      en: "Client Name",
      ar: "اسم العميل",
    },
    company: {
      en: "Company",
      ar: "الشركة",
    },
    role: {
      en: "",
      ar: "",
    },
    city: {
      en: "City",
      ar: "المدينة",
    },
    quote: {
      en: "Add a real client review here.",
      ar: "أضف هنا تقييماً حقيقياً من أحد العملاء.",
    },
    rating: 5,
    order: 5,
    isActive: false,
  },
];

// If the original gallery files have since been placed in Frontend/public,
// use those exact assets; otherwise do not invent or substitute gallery photos.
// Works when run from backend/ or from compiled dist/scripts/.
const frontendPublic = resolve(process.cwd(), "../Frontend/public");
for (const [i, item] of gallery.entries()) {
  const url = `/img/gallery/${i + 1}.webp`;
  if (existsSync(resolve(frontendPublic, url.slice(1)))) {
    item.image = { url, publicId: "" };
  }
}

type Key = { slug: string } | { singleton: string };
type SeedRecord = Record<string, unknown>;

const isDuplicate = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === 11000;

/**
 * Mongoose models are typed individually by the existing module interfaces.
 * The shared helper accepts only these two unique key shapes and validates
 * each document using its actual schema before touching the database.
 */
async function seedRecords<T>(
  model: Model<T>,
  name: string,
  records: ReadonlyArray<{ key: Key; data: object }>,
  dryRun: boolean,
) {
  // Mongoose's generic query type depends on each document's properties.
  // Key is deliberately restricted to the module's existing unique indexes.
  const makeFilter = (key: Key) => key as QueryFilter<T>;

  if (!dryRun) await model.init();

  let inserted = 0;
  let preserved = 0;
  for (const { key, data } of records) {
    const now = new Date();
    const payload: SeedRecord = {
      ...data,
      ...key,
      createdAt: now,
      updatedAt: now,
    };
    await new model(payload).validate();
    if (dryRun) continue;

    const filter = makeFilter(key);
    try {
      const result = await model.updateOne(
        filter,
        { $setOnInsert: payload },
        {
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
          // Existing content and modified timestamps must not change on reruns.
          timestamps: false,
        },
      );
      inserted += result.upsertedCount;
      preserved += result.upsertedCount ? 0 : 1;
    } catch (error) {
      // Concurrent initialization can hit the unique index. Only ignore the
      // error if the exact intended document already exists.
      if (!isDuplicate(error) || !(await model.exists(filter))) throw error;
      preserved++;
    }
  }

  console.log(
    dryRun
      ? `${name}: ${records.length} validated`
      : `${name}: ${inserted} inserted, ${preserved} existing preserved`,
  );
}

const bySlug = <T extends { slug: string }>(items: T[]) =>
  items.map((data) => ({ key: { slug: data.slug }, data }));

const singleton = (key: string, data: object) => [
  { key: { singleton: key }, data },
];

/** The former IndustryDetails listed four legacy service links.
 * Link only real existing active services, if any; never create fake services
 * or store broken service IDs. This affects new inserts only.
 */
async function linkExistingIndustryServices() {
  const requested = [
    { slugs: ["housekeeping"], title: "Housekeeping" },
    { slugs: ["facility-management"], title: "Facility Management" },
    { slugs: ["security", "security-services"], title: "Security Services" },
    { slugs: ["landscaping"], title: "Landscaping" },
  ];
  const existing = await Service.find({
    isActive: true,
    $or: [
      { slug: { $in: requested.flatMap((x) => x.slugs) } },
      { "card.title.en": { $in: requested.map((x) => x.title) } },
    ],
  })
    .select("_id slug card.title")
    .lean();
  const corporate = industries.find(
    (item) => item.slug === "corporate-offices",
  );
  if (!corporate) return;
  corporate.serviceIds = [
    ...new Set(
      requested.flatMap((entry) => {
        const service = existing.find(
          (x) =>
            entry.slugs.includes(x.slug) || x.card?.title?.en === entry.title,
        );
        return service ? [String(service._id)] : [];
      }),
    ),
  ];
}

type LocalizedField = {
  path: string;
  en: string;
  ar: unknown;
  arPresent: boolean;
};

// Walk only plain objects/arrays. Do not descend into ObjectIds, Dates, etc.
function* localizedFields(
  value: unknown,
  path = "",
): Generator<LocalizedField> {
  if (Array.isArray(value)) {
    for (const [i, item] of value.entries()) {
      yield* localizedFields(item, path ? `${path}.${i}` : String(i));
    }
    return;
  }
  if (value === null || typeof value !== "object") return;
  if (
    Object.getPrototypeOf(value) !== Object.prototype &&
    Object.getPrototypeOf(value) !== null
  )
    return;
  const object = value as Record<string, unknown>;

  if (path && typeof object.en === "string") {
    yield {
      path,
      en: object.en,
      ar: object.ar,
      arPresent: Object.prototype.hasOwnProperty.call(object, "ar"),
    };
    return;
  }
  for (const [key, child] of Object.entries(object)) {
    if (
      key === "_id" ||
      key === "__v" ||
      key.includes(".") ||
      key.startsWith("$") ||
      key.includes("\0")
    )
      continue;
    yield* localizedFields(child, path ? `${path}.${key}` : key);
  }
}

const blankArabic = (value: unknown) =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && value.trim() === "");

// Per-module dictionaries prevent unrelated modules from supplying translations.
// Conflicting translations for the same English source are skipped.
function translationMap(records: ReadonlyArray<{ key: Key; data: object }>) {
  const translations = new Map<string, string>();
  const ambiguous = new Set<string>();
  for (const { data } of records) {
    for (const field of localizedFields(data)) {
      const english = field.en.trim();
      if (!english) continue;
      if (typeof field.ar !== "string" || !field.ar.trim()) {
        throw new Error(`Missing Arabic in seed source: ${field.path}`);
      }
      const arabic = field.ar.trim();
      const previous = translations.get(english);
      if (previous !== undefined && previous !== arabic) ambiguous.add(english);
      translations.set(english, arabic);
    }
  }
  for (const english of ambiguous) translations.delete(english);
  return translations;
}

function planArabicUpdates(
  document: unknown,
  translations: ReadonlyMap<string, string>,
) {
  const updates: Record<string, string> = {};
  const guards: Record<string, unknown> = {};
  const needsReview: string[] = [];

  for (const field of localizedFields(document)) {
    if (!field.en.trim() || !blankArabic(field.ar)) continue;
    const arabic = translations.get(field.en.trim());
    if (!arabic) {
      needsReview.push(field.path);
      continue;
    }

    const englishPath = `${field.path}.en`;
    const arabicPath = `${field.path}.ar`;
    updates[arabicPath] = arabic;
    // Compare exact stored values, not just the array index or slug. This
    // prevents overwrites if a concurrent admin edit changes these fields.
    guards[englishPath] = { $eq: field.en };
    guards[arabicPath] =
      !field.arPresent || field.ar === undefined
        ? { $exists: false }
        : { $eq: field.ar };
  }

  return { updates, guards, needsReview };
}

// Offline checks of preservation, nested arrays and repeatability.
function testBackfill() {
  const translations = new Map([
    ["Hello", "مرحبا"],
    ["World", "العالم"],
  ]);
  const doc = {
    title: { en: "Hello", ar: "" },
    details: [
      { en: "World", ar: " " },
      { en: "Hello", ar: "ترجمة موجودة" },
      { en: "Custom admin text", ar: "" },
      { en: "Hello" },
      { en: "World", ar: null },
      { en: "", ar: "" },
    ],
    isActive: true,
    image: { url: "/original.png", publicId: "original" },
  };
  const before = JSON.stringify(doc);
  const plan = planArabicUpdates(doc, translations);
  assert.deepEqual(plan.updates, {
    "title.ar": "مرحبا",
    "details.0.ar": "العالم",
    "details.3.ar": "مرحبا",
    "details.4.ar": "العالم",
  });
  assert.deepEqual(plan.needsReview, ["details.2"]);
  assert.deepEqual(plan.guards["details.3.ar"], { $exists: false });
  assert.deepEqual(plan.guards["details.0.ar"], { $eq: " " });
  assert.deepEqual(plan.guards["details.0.en"], { $eq: "World" });
  assert.equal(JSON.stringify(doc), before);
  const filled = { title: { en: "Hello", ar: "مرحبا" } };
  assert.deepEqual(planArabicUpdates(filled, translations).updates, {});
}

async function backfillArabic<T>(
  model: Model<T>,
  name: string,
  records: ReadonlyArray<{ key: Key; data: object }>,
  preview: boolean,
) {
  const translations = translationMap(records);
  let scanned = 0;
  let updatedDocuments = 0;
  let updatedFields = 0;
  let unmatchedFields = 0;
  let conflicts = 0;

  // Raw reads retain the distinction between missing, null and empty fields.
  // Raw writes avoid Mongoose's filter trim setters changing whitespace guards.
  // All replacement values were checked against the original seed translation
  // data; only the specific Arabic paths discovered above are written.
  for await (const document of model.collection.find({})) {
    scanned++;
    const plan = planArabicUpdates(document, translations);
    unmatchedFields += plan.needsReview.length;

    for (const path of plan.needsReview) {
      console.log(`  Review ${name} (${String(document._id)}): ${path}.ar`);
    }

    const count = Object.keys(plan.updates).length;
    if (!count) continue;
    if (preview) {
      updatedDocuments++;
      updatedFields += count;
      continue;
    }

    const result = await model.collection.updateOne(
      { _id: document._id, ...plan.guards },
      {
        $set: plan.updates,
        // Advance the Mongoose revision so an already-open stale admin save
        // cannot silently undo the backfill. Other content/timestamps stay put.
        $inc: { __v: 1 },
      },
      { upsert: false },
    );
    if (!result.matchedCount) {
      conflicts++;
      console.warn(
        `  Concurrent update in ${name} (${String(document._id)}); rerun.`,
      );
      continue;
    }
    updatedDocuments++;
    updatedFields += count;
  }
  console.log(
    `${name}: ${scanned} scanned, ${updatedDocuments} ${preview ? "would update" : "updated"}, ` +
      `${updatedFields} Arabic fields ${preview ? "planned" : "filled"}, ` +
      `${unmatchedFields} unmatched, ${conflicts} conflicts`,
  );
  return { updatedFields, unmatchedFields, conflicts };
}

const run = async () => {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const preview = args.includes("--preview");
  const insertMissing = args.includes("--insert-missing");
  const allowed = ["--dry-run", "--preview", "--insert-missing"];
  if (
    args.some((arg) => !allowed.includes(arg)) ||
    [dryRun, preview, insertMissing].filter(Boolean).length > 1
  ) {
    throw new Error(
      "Use no option, --dry-run, --preview, or --insert-missing (one at a time).",
    );
  }

  testBackfill();
  if (!dryRun) {
    if (!process.env.MONGODB_URI) {
      throw new Error(
        "Set MONGODB_URI in backend/.env before running this seeder.",
      );
    }
    if (!insertMissing) {
      // In backfill/preview mode do not create collections or build indexes.
      mongoose.set("autoCreate", false);
      mongoose.set("autoIndex", false);
    }
    await mongoose.connect(process.env.MONGODB_URI);
    if (insertMissing) await linkExistingIndustryServices();
  }

  const totals = { updatedFields: 0, unmatchedFields: 0, conflicts: 0 };
  async function processModule<T>(
    model: Model<T>,
    name: string,
    records: ReadonlyArray<{ key: Key; data: object }>,
  ) {
    // Validate all supplied source translations and model data first.
    translationMap(records);
    await seedRecords(model, name, records, true);
    if (dryRun) return;
    if (insertMissing) await seedRecords(model, name, records, false);
    const result = await backfillArabic(model, name, records, preview);
    totals.updatedFields += result.updatedFields;
    totals.unmatchedFields += result.unmatchedFields;
    totals.conflicts += result.conflicts;
  }

  await processModule(
    WhyChooseUs,
    "Why Choose Us",
    singleton("why-choose-us", whyChooseUs),
  );
  await processModule(
    AppointmentBanner,
    "Appointment Banner",
    singleton("appointment-banner", appointmentBanner),
  );
  await processModule(
    PrivacyPolicy,
    "Privacy Policy",
    singleton("privacy-policy", privacyPolicy),
  );
  await processModule(
    TermsAndConditions,
    "Terms & Conditions",
    singleton("terms-and-conditions", termsAndConditions),
  );
  await processModule(
    GlobalFootprint,
    "Global Footprint",
    bySlug(globalFootprint),
  );
  await processModule(ServiceArea, "Service Areas", bySlug(serviceAreas));
  await processModule(Industry, "Industries", bySlug(industries));
  await processModule(Career, "Careers", bySlug(careers));
  await processModule(GalleryItem, "Gallery", bySlug(gallery));
  await processModule(Testimonial, "Testimonials", bySlug(testimonials));

  if (dryRun) {
    console.log(
      "All seed records, translations and backfill checks passed (no database connection or writes).",
    );
  } else {
    console.log(
      `Total: ${totals.updatedFields} Arabic fields ${preview ? "would be filled" : "filled"}, ${totals.unmatchedFields} unmatched, ${totals.conflicts} conflicts.`,
    );
    if (totals.unmatchedFields) {
      console.log(
        "Unmatched English content needs manual Arabic translations in admin.",
      );
    }
    if (totals.conflicts) process.exitCode = 1;
  }
  console.log(
    "Existing drafts stay drafts. Provide genuine Terms & Conditions separately.",
  );
};

void run()
  .catch((error: unknown) => {
    console.error(
      "Frontend content seeding failed:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
