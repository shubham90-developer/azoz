// Usage: npm run seed:services   (reads MONGODB_URI from .env)
// Creates the services below in English + Arabic, and attaches the SAME
// Cloudinary images / video (set in MEDIA below) to every service and detail.
// Safe to re-run: a service whose English title already exists is skipped
// (so nothing you edited or uploaded later is overwritten).
import "dotenv/config";
import mongoose from "mongoose";
import { Service } from "../modules/services/model";

type L = { en: string; ar: string };
type Detail = { title: L; description: L };
type Seed = { title: L; desc: L; details: Detail[] };

// ─────────────────────────────────────────────────────────────────────────────
// Shared media applied to EVERY service (already uploaded to Cloudinary).
// English and Arabic each have their own file.
// To leave a slot empty, set its url to "".
// ─────────────────────────────────────────────────────────────────────────────
type Media = { url: string; publicId: string };
type LMedia = { en: Media; ar: Media };

const CLD = "https://res.cloudinary.com/p3guapbp";

const MEDIA: Record<
  "iconImg" | "cardImg" | "mainImg" | "bgImage" | "bgVideo" | "detailImg",
  LMedia
> = {
  iconImg: {
    en: {
      url: `${CLD}/image/upload/v1795428255/audit-website/services/images/vygrnjlgecog3ypdlq9x.avif`,
      publicId: "audit-website/services/images/vygrnjlgecog3ypdlq9x",
    },
    ar: {
      url: `${CLD}/image/upload/v1795428256/audit-website/services/images/fjo3sswgxek7vs0nlqmh.avif`,
      publicId: "audit-website/services/images/fjo3sswgxek7vs0nlqmh",
    },
  },
  cardImg: {
    en: {
      url: `${CLD}/image/upload/v1795428260/audit-website/services/images/o2flpqu0dnjmqzinjscu.jpg`,
      publicId: "audit-website/services/images/o2flpqu0dnjmqzinjscu",
    },
    ar: {
      url: `${CLD}/image/upload/v1795428263/audit-website/services/images/eypyo5g8m9l9qfkumhqb.jpg`,
      publicId: "audit-website/services/images/eypyo5g8m9l9qfkumhqb",
    },
  },
  mainImg: {
    en: {
      url: `${CLD}/image/upload/v1795428267/audit-website/services/images/c2ygcofagroon0eldeb8.jpg`,
      publicId: "audit-website/services/images/c2ygcofagroon0eldeb8",
    },
    ar: {
      url: `${CLD}/image/upload/v1795428271/audit-website/services/images/ohiicklyyjirtfpscm5v.jpg`,
      publicId: "audit-website/services/images/ohiicklyyjirtfpscm5v",
    },
  },
  bgImage: {
    en: {
      url: `${CLD}/image/upload/v1795428276/audit-website/services/images/i4wr7cqjkgujrp4uqd2g.jpg`,
      publicId: "audit-website/services/images/i4wr7cqjkgujrp4uqd2g",
    },
    ar: {
      url: `${CLD}/image/upload/v1795428280/audit-website/services/images/oqpnrbymi7uf2dmnzxbt.jpg`,
      publicId: "audit-website/services/images/oqpnrbymi7uf2dmnzxbt",
    },
  },
  bgVideo: {
    en: {
      url: `${CLD}/video/upload/v1795428282/audit-website/services/videos/ntrcpq33lciimmddzhp3.mp4`,
      publicId: "audit-website/services/videos/ntrcpq33lciimmddzhp3",
    },
    ar: {
      url: `${CLD}/video/upload/v1795428284/audit-website/services/videos/v3ysfkzg7vpvqf7eegox.mp4`,
      publicId: "audit-website/services/videos/v3ysfkzg7vpvqf7eegox",
    },
  },
  // Image used for every detail item
  detailImg: {
    en: {
      url: `${CLD}/image/upload/v1795428288/audit-website/services/images/evgucxyvegrrtekifnol.jpg`,
      publicId: "audit-website/services/images/evgucxyvegrrtekifnol",
    },
    ar: {
      url: `${CLD}/image/upload/v1795428291/audit-website/services/images/ymlubne9sppfeipaxakg.jpg`,
      publicId: "audit-website/services/images/ymlubne9sppfeipaxakg",
    },
  },
};

// Builds { en: [media], ar: [media] }, skipping any language whose url is blank.
const media = (m: LMedia) => ({
  en: m.en.url ? [{ ...m.en }] : [],
  ar: m.ar.url ? [{ ...m.ar }] : [],
});

// ─────────────────────────────────────────────────────────────────────────────
// PER-SERVICE IMAGES: each service and each "what we offer" item gets its own
// photo. The same URL is used for English and Arabic. Change a photo by editing
// the keys below (or add your own URL to PHOTOS). Anything without an image
// falls back to the shared Cloudinary image in MEDIA.
// NOTE: the frontend must allow images.unsplash.com in next.config (remotePatterns).
//   cardImg: card on the /services listing   mainImg: image on the service page
//   bgImage: banner background
// ─────────────────────────────────────────────────────────────────────────────
type ServiceImages = { cardImg: string; mainImg: string; bgImage: string };

// Free Unsplash photos (images.unsplash.com). Each key is a short description
// of the photo; the value is the full Unsplash photo id.
const PHOTOS = {
  calcDesk: "1626266061368-46a8f578ddd6", // person using calculator at desk
  lateOffice: "1758520145132-b0ecdb967295", // colleagues working late in office
  calcPaper: "1710492341412-8b3aee7e70a6", // person holding calculator over paper
  booksCalendar: "1507831228884-93d43e81a99d", // books and calendar on table
  docsMeeting: "1758519288948-e3c87d2d78d8", // businessmen discussing documents
  chartsLaptop: "1758519289013-9442fb2aeac6", // businessmen discussing charts on laptop
  chartsCafe: "1758519289079-af6450f8b9fc", // businessmen discussing charts in cafe
  signing: "1758519288480-1489c17b1519", // businessmen signing a document
  calcPointing: "1713461983836-de0a45009424", // person pointing at calculator
  deskPerson: "1664382951020-41874ae61a44", // person sitting at a desk
  macbook: "1511376868136-742c0de8c9a8", // person using laptop
  laptopTable: "1713946598391-ebf4255cdd64", // man at table in front of laptop
  oldLedger: "1760307837453-ce60cb209e52", // open ledger with handwritten notes
  ledgerTables: "1791220154254-88b0dd9188fe", // open ledger with tables on desk
  ledgerInk: "1780246033063-b058393796a0", // ledger book with inkwell
  penPaper: "1462642109801-4ac2971a3a51", // pen on lined paper
  keyboard: "1659012826730-0cd2088ec387", // keyboard close-up
  creditCard: "1652020503800-0ed3e0021746", // credit card close-up
  taxForms: "1772588627342-5ec373e236d8", // hands holding tax forms with calculator and laptop
} as const;
type PhotoKey = keyof typeof PHOTOS;

const unsplash = (key: PhotoKey, w: number) =>
  `https://images.unsplash.com/photo-${PHOTOS[key]}?auto=format&fit=crop&w=${w}&q=80`;

const forService = (card: PhotoKey, bg: PhotoKey): ServiceImages => ({
  cardImg: unsplash(card, 1200),
  mainImg: unsplash(card, 1200),
  bgImage: unsplash(bg, 1920),
});

// Card / service-page image and banner background for each service.
// Every service has its own photos: no photo is used by two services here.
const SERVICE_IMAGES: Record<string, ServiceImages> = {
  "Audit & Assurance": forService("calcDesk", "lateOffice"),
  "Tax Services": forService("taxForms", "taxForms"),
  "Advisory Services": forService("docsMeeting", "docsMeeting"),
  "Consulting Services": forService("chartsCafe", "chartsCafe"),
  "Accounting & Other Services": forService("deskPerson", "deskPerson"),
  "Auditing Services": forService("ledgerTables", "ledgerTables"),
  "Accounting Services": forService("calcPointing", "penPaper"),
  "Bookkeeping Services": forService("oldLedger", "ledgerInk"),
  "VAT Consultancy": forService("calcPaper", "calcPaper"),
  "Corporate Tax Services": forService("booksCalendar", "booksCalendar"),
  "Tax Consultancy": forService("signing", "signing"),
  "Financial Reporting": forService("chartsLaptop", "chartsLaptop"),
  "Payroll Management": forService("creditCard", "creditCard"),
  "Business Advisory": forService("laptopTable", "laptopTable"),
  "Accounting Software Support": forService("macbook", "keyboard"),
};

// "What we offer" image for each detail item, in the same order as the
// details listed for that service.
const DETAIL_IMAGES: Record<string, PhotoKey[]> = {
  "Audit & Assurance": [
    "calcDesk",
    "lateOffice",
    "ledgerTables",
    "oldLedger",
    "penPaper",
    "booksCalendar",
    "creditCard",
    "signing",
  ],
  "Tax Services": [
    "taxForms",
    "calcPaper",
    "docsMeeting",
    "chartsLaptop",
    "booksCalendar",
    "calcDesk",
    "chartsCafe",
  ],
  "Advisory Services": [
    "lateOffice",
    "docsMeeting",
    "calcPointing",
    "macbook",
    "oldLedger",
  ],
  "Consulting Services": [
    "chartsLaptop",
    "signing",
    "laptopTable",
    "chartsCafe",
    "keyboard",
  ],
  "Accounting & Other Services": [
    "ledgerInk",
    "ledgerTables",
    "deskPerson",
    "penPaper",
    "creditCard",
    "booksCalendar",
    "oldLedger",
  ],
  "Auditing Services": ["calcDesk", "lateOffice", "ledgerTables"],
  "Accounting Services": ["laptopTable", "calcPointing", "booksCalendar"],
  "Bookkeeping Services": ["keyboard", "oldLedger", "penPaper"],
  "VAT Consultancy": ["signing", "calcPaper", "taxForms"],
  "Corporate Tax Services": ["taxForms", "calcPaper", "docsMeeting"],
  "Tax Consultancy": ["chartsCafe", "signing", "calcDesk"],
  "Financial Reporting": ["ledgerTables", "chartsLaptop", "calcPointing"],
  "Payroll Management": ["calcPointing", "creditCard", "calcPaper"],
  "Business Advisory": ["laptopTable", "chartsLaptop", "chartsCafe"],
  "Accounting Software Support": ["macbook", "keyboard", "docsMeeting"],
};

// Uses the service's own image if set, otherwise the shared default.
const pick = (own: string | undefined, fallback: LMedia) =>
  own
    ? media({
        en: { url: own, publicId: "" },
        ar: { url: own, publicId: "" },
      })
    : media(fallback);

const d = (te: string, ta: string, de: string, da: string): Detail => ({
  title: { en: te, ar: ta },
  description: { en: de, ar: da },
});

const SERVICES: Seed[] = [
  {
    title: { en: "Audit & Assurance", ar: "التدقيق والتأكيد" },
    desc: {
      en: "Reliable financial statements that build trust with banks, investors and authorities.",
      ar: "قوائم مالية موثوقة تبني الثقة لدى البنوك والمستثمرين والجهات الرسمية.",
    },
    details: [
      d(
        "External (Statutory) Audit",
        "التدقيق الخارجي (النظامي)",
        "Annual audit of financial statements for mainland and free zone companies.",
        "تدقيق سنوي للقوائم المالية لشركات البر الرئيسي والمناطق الحرة.",
      ),
      d(
        "Internal Audit",
        "التدقيق الداخلي",
        "Independent review of your controls, processes and risks.",
        "مراجعة مستقلة لضوابطك وإجراءاتك ومخاطرك.",
      ),
      d(
        "Special-Purpose Audits",
        "تدقيق الأغراض الخاصة",
        "Audits for banks, project funds, grants or specific contracts.",
        "تدقيق مخصص للبنوك وتمويل المشاريع والمنح أو العقود المحددة.",
      ),
      d(
        "Forensic & Fraud Audits",
        "التدقيق الجنائي وتدقيق الاحتيال",
        "Investigation of suspected fraud or financial irregularities.",
        "التحقيق في حالات الاحتيال المشتبه بها أو المخالفات المالية.",
      ),
      d(
        "Agreed-Upon Procedures",
        "إجراءات متفق عليها",
        "Checks tailored to the exact needs of you or a third party.",
        "فحوصات مصممة وفق الاحتياجات الدقيقة لك أو لطرف ثالث.",
      ),
      d(
        "Review Engagements",
        "مهام المراجعة المحدودة",
        "A lighter assurance option for smaller businesses.",
        "خيار تأكيد أخف مناسب للشركات الصغيرة.",
      ),
      d(
        "AML Compliance Audits",
        "تدقيق الالتزام بمكافحة غسل الأموال",
        "Independent review of anti-money laundering and KYC controls.",
        "مراجعة مستقلة لضوابط مكافحة غسل الأموال واعرف عميلك (KYC).",
      ),
      d(
        "Due Diligence",
        "العناية الواجبة",
        "Financial checks before you buy, sell or invest in a business.",
        "فحوصات مالية قبل شراء نشاط تجاري أو بيعه أو الاستثمار فيه.",
      ),
    ],
  },
  {
    title: { en: "Tax Services", ar: "الخدمات الضريبية" },
    desc: {
      en: "Corporate Tax and VAT support that keeps you compliant and avoids penalties.",
      ar: "دعم في ضريبة الشركات وضريبة القيمة المضافة يضمن التزامك ويجنبك الغرامات.",
    },
    details: [
      d(
        "Corporate Tax",
        "ضريبة الشركات",
        "Registration, tax returns and impact assessments under UAE Corporate Tax law.",
        "التسجيل والإقرارات الضريبية وتقييم الأثر وفق قانون ضريبة الشركات في الإمارات.",
      ),
      d(
        "VAT Services",
        "خدمات ضريبة القيمة المضافة",
        "Registration, VAT returns, refunds and voluntary disclosures.",
        "التسجيل وإقرارات ضريبة القيمة المضافة واسترداد الضريبة والإفصاحات الطوعية.",
      ),
      d(
        "Transfer Pricing",
        "التسعير التحويلي",
        "Policies and documentation for transactions between related companies.",
        "سياسات ومستندات للمعاملات بين الشركات ذات العلاقة.",
      ),
      d(
        "Country-by-Country Reporting",
        "التقارير الخاصة بكل دولة",
        "Preparation and filing for large multinational groups.",
        "إعداد التقارير وتقديمها للمجموعات الكبرى متعددة الجنسيات.",
      ),
      d(
        "Tax Health Check",
        "مراجعة الوضع الضريبي",
        "A review of your tax position to find and fix risks early.",
        "مراجعة لوضعك الضريبي لاكتشاف المخاطر ومعالجتها مبكراً.",
      ),
      d(
        "FTA Audit Support",
        "دعم تدقيق الهيئة الاتحادية للضرائب",
        "We prepare and support you during Federal Tax Authority audits.",
        "نجهّزك وندعمك أثناء عمليات التدقيق التي تجريها الهيئة الاتحادية للضرائب.",
      ),
      d(
        "Tax Planning & Structuring",
        "التخطيط الضريبي وهيكلة الأعمال",
        "Efficient and compliant structures for local and cross-border business.",
        "هياكل فعّالة وملتزمة للأعمال المحلية والعابرة للحدود.",
      ),
    ],
  },
  {
    title: { en: "Advisory Services", ar: "الخدمات الاستشارية" },
    desc: {
      en: "Better controls, better governance, better decisions.",
      ar: "ضوابط أفضل، حوكمة أفضل، قرارات أفضل.",
    },
    details: [
      d(
        "Risk Management & Internal Controls",
        "إدارة المخاطر والرقابة الداخلية",
        "Identify key risks and build controls that work.",
        "تحديد المخاطر الرئيسية وبناء ضوابط فعّالة.",
      ),
      d(
        "Corporate Governance",
        "حوكمة الشركات",
        "Board support and governance frameworks that meet best practice.",
        "دعم مجالس الإدارة وأطر حوكمة تتوافق مع أفضل الممارسات.",
      ),
      d(
        "Financial Management",
        "الإدارة المالية",
        "Budgeting, forecasting and cost control support.",
        "دعم في إعداد الموازنات والتوقعات ومراقبة التكاليف.",
      ),
      d(
        "Business Process Improvement",
        "تحسين العمليات التشغيلية",
        "Find gaps, remove delays and add automation.",
        "اكتشاف الثغرات وإزالة التأخير وإضافة الأتمتة.",
      ),
      d(
        "Fraud Risk Management",
        "إدارة مخاطر الاحتيال",
        "Fraud risk assessments and prevention programmes.",
        "تقييم مخاطر الاحتيال وبرامج الوقاية.",
      ),
    ],
  },
  {
    title: { en: "Consulting Services", ar: "خدمات الاستشارات المتخصصة" },
    desc: {
      en: "Expert support for the big decisions in your business.",
      ar: "دعم الخبراء للقرارات الكبرى في أعمالك.",
    },
    details: [
      d(
        "Business Valuation",
        "تقييم الأعمال",
        "Value of a business, its shares or intangible assets.",
        "تقدير قيمة المنشأة أو أسهمها أو أصولها غير الملموسة.",
      ),
      d(
        "Mergers & Acquisitions",
        "الاندماج والاستحواذ",
        "Deal structuring, due diligence and post-deal integration.",
        "هيكلة الصفقات والعناية الواجبة والدمج بعد إتمام الصفقة.",
      ),
      d(
        "Financial Models & Feasibility Studies",
        "النماذج المالية ودراسات الجدوى",
        "Projections and business plans for banks and investors.",
        "توقعات وخطط أعمال للبنوك والمستثمرين.",
      ),
      d(
        "Family Business & Succession Planning",
        "الشركات العائلية وتخطيط التعاقب",
        "Plan the next generation and protect family wealth.",
        "التخطيط للجيل القادم وحماية ثروة العائلة.",
      ),
      d(
        "IT Audit & Cybersecurity Review",
        "تدقيق تقنية المعلومات ومراجعة الأمن السيبراني",
        "Check that your systems and data are secure and well-controlled.",
        "التأكد من أمان أنظمتك وبياناتك وإحكام الرقابة عليها.",
      ),
    ],
  },
  {
    title: {
      en: "Accounting & Other Services",
      ar: "المحاسبة والخدمات الأخرى",
    },
    desc: {
      en: "Day-to-day finance support and specialised services.",
      ar: "دعم مالي يومي وخدمات متخصصة.",
    },
    details: [
      d(
        "Accounting & Bookkeeping",
        "المحاسبة ومسك الدفاتر",
        "Accurate monthly books on Xero, QuickBooks, Zoho or your own system.",
        "دفاتر شهرية دقيقة على Xero أو QuickBooks أو Zoho أو نظامك الخاص.",
      ),
      d(
        "Financial Statement Preparation",
        "إعداد القوائم المالية",
        "IFRS financial statements ready for audit and banks.",
        "قوائم مالية وفق IFRS جاهزة للتدقيق وللبنوك.",
      ),
      d(
        "Outsourced CFO",
        "المدير المالي الخارجي",
        "Senior finance leadership without a full-time cost.",
        "قيادة مالية عليا دون تكلفة موظف بدوام كامل.",
      ),
      d(
        "Litigation Support",
        "دعم التقاضي",
        "Financial expert reports and calculation of damages in disputes.",
        "تقارير الخبراء الماليين واحتساب التعويضات في النزاعات.",
      ),
      d(
        "Employee Benefit Audits",
        "تدقيق مزايا الموظفين",
        "Reviews of end-of-service, pension and benefit schemes.",
        "مراجعة برامج نهاية الخدمة والتقاعد والمزايا.",
      ),
      d(
        "ESG & Sustainability Reviews",
        "مراجعات الحوكمة البيئية والاجتماعية والاستدامة",
        "Support with sustainability reporting and compliance.",
        "دعم في تقارير الاستدامة والالتزام بمتطلباتها.",
      ),
      d(
        "Liquidation Services",
        "خدمات التصفية",
        "Company closure and liquidation reports.",
        "إغلاق الشركات وتقارير التصفية.",
      ),
    ],
  },
  {
    title: { en: "Auditing Services", ar: "خدمات التدقيق" },
    desc: {
      en: "Independent audit services that protect owners, support your bank and licensing needs and give stakeholders confidence in your numbers.",
      ar: "خدمات تدقيق مستقلة تحمي الملاك وتدعم متطلبات البنوك والتراخيص وتمنح أصحاب المصلحة الثقة في أرقامك.",
    },
    details: [
      d(
        "External Audit",
        "التدقيق الخارجي",
        "Statutory and voluntary audits performed to international auditing standards, with a clear and timely report.",
        "تدقيق نظامي واختياري وفق معايير التدقيق الدولية، مع تقرير واضح يُسلَّم في الوقت المحدد.",
      ),
      d(
        "Internal Audit",
        "التدقيق الداخلي",
        "Independent review of your processes and controls to find weaknesses and reduce risk.",
        "مراجعة مستقلة لإجراءاتك وضوابطك الداخلية لاكتشاف نقاط الضعف وتقليل المخاطر.",
      ),
      d(
        "Free Zone & Regulatory Audits",
        "تدقيق المناطق الحرة والجهات الرقابية",
        "Audit reports that meet free zone authority and regulator requirements for licence renewal and compliance.",
        "تقارير تدقيق تستوفي متطلبات سلطات المناطق الحرة والجهات الرقابية لتجديد الرخص والالتزام.",
      ),
    ],
  },
  {
    title: { en: "Accounting Services", ar: "خدمات المحاسبة" },
    desc: {
      en: "Accurate, up-to-date accounts and clear financial information, so you always know where your business stands.",
      ar: "حسابات دقيقة ومحدّثة ومعلومات مالية واضحة، لتعرف دائماً وضع أعمالك المالي.",
    },
    details: [
      d(
        "Complete Accounting Support",
        "دعم محاسبي متكامل",
        "We manage your day-to-day accounting so you can focus on running your business.",
        "ندير أعمالك المحاسبية اليومية لتتفرغ أنت لإدارة نشاطك.",
      ),
      d(
        "Account Reconciliation",
        "مطابقة الحسابات",
        "Bank, supplier and customer accounts reconciled regularly to keep your records accurate.",
        "مطابقة دورية للحسابات البنكية وحسابات الموردين والعملاء للحفاظ على دقة سجلاتك.",
      ),
      d(
        "Year-End Closing",
        "الإقفال السنوي",
        "Adjustments, schedules and closing entries prepared so your year-end is smooth and audit-ready.",
        "إعداد التسويات والجداول وقيود الإقفال لتمرّ نهاية السنة بسلاسة وتكون جاهزاً للتدقيق.",
      ),
    ],
  },
  {
    title: { en: "Bookkeeping Services", ar: "خدمات مسك الدفاتر" },
    desc: {
      en: "Reliable day-to-day bookkeeping that keeps every transaction recorded correctly and your records ready for tax and audit.",
      ar: "مسك دفاتر يومي موثوق يضمن تسجيل كل معاملة بشكل صحيح وإبقاء سجلاتك جاهزة للضرائب والتدقيق.",
    },
    details: [
      d(
        "Daily Transaction Recording",
        "تسجيل المعاملات اليومية",
        "Sales, purchases, receipts and payments recorded accurately and on time.",
        "تسجيل المبيعات والمشتريات والمقبوضات والمدفوعات بدقة وفي وقتها.",
      ),
      d(
        "Monthly Ledger Maintenance",
        "إعداد دفاتر الأستاذ الشهرية",
        "Ledgers reviewed and kept clean every month, with errors corrected quickly.",
        "مراجعة دفاتر الأستاذ وإبقاؤها منظمة كل شهر مع تصحيح الأخطاء بسرعة.",
      ),
      d(
        "Document Organisation",
        "تنظيم المستندات",
        "Invoices and supporting documents sorted and filed for easy access and review.",
        "ترتيب الفواتير والمستندات الداعمة وحفظها لسهولة الوصول إليها ومراجعتها.",
      ),
    ],
  },
  {
    title: { en: "VAT Consultancy", ar: "استشارات ضريبة القيمة المضافة" },
    desc: {
      en: "Expert VAT guidance, from registration to returns and Federal Tax Authority queries, so you stay compliant and avoid penalties.",
      ar: "إرشاد متخصص في ضريبة القيمة المضافة، من التسجيل إلى الإقرارات واستفسارات الهيئة الاتحادية للضرائب، لتبقى ملتزماً وتتجنب الغرامات.",
    },
    details: [
      d(
        "VAT Registration & Deregistration",
        "التسجيل وإلغاء التسجيل في ضريبة القيمة المضافة",
        "We assess whether you must register, handle the application and manage deregistration when needed.",
        "نقيّم مدى وجوب تسجيلك، ونتولى تقديم الطلب، ونتعامل مع إلغاء التسجيل عند الحاجة.",
      ),
      d(
        "VAT Return Filing",
        "تقديم إقرارات ضريبة القيمة المضافة",
        "Periodic VAT returns prepared and filed on time with correct treatment of your transactions.",
        "إعداد الإقرارات الدورية وتقديمها في موعدها مع المعالجة الصحيحة لمعاملاتك.",
      ),
      d(
        "VAT Health Check & Penalty Support",
        "مراجعة الالتزام والدعم في الغرامات",
        "We review your VAT position, fix errors and help resolve or reduce penalties.",
        "نراجع وضعك الضريبي ونصحح الأخطاء ونساعدك في معالجة الغرامات أو تخفيفها.",
      ),
    ],
  },
  {
    title: { en: "Corporate Tax Services", ar: "خدمات ضريبة الشركات" },
    desc: {
      en: "End-to-end UAE corporate tax support, from registration and computation to annual return filing.",
      ar: "دعم متكامل لضريبة الشركات في دولة الإمارات، من التسجيل والاحتساب إلى تقديم الإقرار السنوي.",
    },
    details: [
      d(
        "Corporate Tax Registration",
        "التسجيل في ضريبة الشركات",
        "We register your business with the Federal Tax Authority and set up your tax profile correctly.",
        "نسجّل منشأتك لدى الهيئة الاتحادية للضرائب ونُعدّ ملفك الضريبي بشكل صحيح.",
      ),
      d(
        "Tax Computation & Return Filing",
        "احتساب الضريبة وتقديم الإقرار",
        "Taxable income calculated and annual returns prepared and filed on time.",
        "احتساب الدخل الخاضع للضريبة وإعداد الإقرارات السنوية وتقديمها في موعدها.",
      ),
      d(
        "Exemptions & Reliefs Advice",
        "المشورة بشأن الإعفاءات والتسهيلات",
        "Guidance on exemptions, reliefs and qualifying free zone treatment that may apply to you.",
        "إرشاد بشأن الإعفاءات والتسهيلات ومعاملة المناطق الحرة المؤهلة التي قد تنطبق عليك.",
      ),
    ],
  },
  {
    title: { en: "Tax Consultancy", ar: "الاستشارات الضريبية" },
    desc: {
      en: "Practical tax advice and planning that helps you structure your business and transactions and pay only what you owe.",
      ar: "استشارات وتخطيط ضريبي عملي يساعدك على هيكلة أعمالك ومعاملاتك ودفع ما يترتب عليك فقط.",
    },
    details: [
      d(
        "Tax Planning",
        "التخطيط الضريبي",
        "Legal and practical ways to plan your tax position before decisions are made.",
        "طرق نظامية وعملية لتخطيط وضعك الضريبي قبل اتخاذ القرارات.",
      ),
      d(
        "Transaction & Structure Advice",
        "المشورة بشأن المعاملات والهياكل",
        "Tax review of contracts, restructuring and cross-border transactions.",
        "مراجعة ضريبية للعقود وإعادة الهيكلة والمعاملات العابرة للحدود.",
      ),
      d(
        "Tax Audit Support",
        "دعم التدقيق الضريبي",
        "We represent you in tax audits and prepare the documents authorities ask for.",
        "نمثّلك في عمليات التدقيق الضريبي ونجهّز المستندات التي تطلبها الجهات المختصة.",
      ),
    ],
  },
  {
    title: { en: "Financial Reporting", ar: "التقارير المالية" },
    desc: {
      en: "Clear, accurate financial reports prepared to international standards for banks, investors, regulators and management.",
      ar: "تقارير مالية واضحة ودقيقة تُعدّ وفق المعايير الدولية للبنوك والمستثمرين والجهات الرقابية والإدارة.",
    },
    details: [
      d(
        "IFRS Financial Statements",
        "القوائم المالية وفق IFRS",
        "Annual financial statements prepared in line with IFRS and ready for audit.",
        "قوائم مالية سنوية تُعدّ وفق المعايير الدولية للتقارير المالية (IFRS) وجاهزة للتدقيق.",
      ),
      d(
        "Management Reports",
        "التقارير الإدارية",
        "Monthly or quarterly reports and dashboards that show performance at a glance.",
        "تقارير ولوحات متابعة شهرية أو ربع سنوية تعرض الأداء بنظرة سريعة.",
      ),
      d(
        "Budgeting & Forecasting",
        "الموازنات والتوقعات المالية",
        "Budgets and cash-flow forecasts that help you plan and track your goals.",
        "موازنات وتوقعات للتدفقات النقدية تساعدك على التخطيط ومتابعة أهدافك.",
      ),
    ],
  },
  {
    title: { en: "Payroll Management", ar: "إدارة الرواتب" },
    desc: {
      en: "Accurate and timely payroll handled end to end, so your employees are paid correctly and you stay compliant.",
      ar: "إدارة رواتب دقيقة وفي موعدها من البداية إلى النهاية، لتُصرف مستحقات موظفيك بشكل صحيح وتبقى ملتزماً.",
    },
    details: [
      d(
        "Salary Calculation & Payslips",
        "احتساب الرواتب وقسائم الراتب",
        "Salaries, allowances and deductions calculated accurately, with payslips issued each month.",
        "احتساب الرواتب والبدلات والخصومات بدقة وإصدار قسائم الراتب كل شهر.",
      ),
      d(
        "Wage Protection System (WPS)",
        "نظام حماية الأجور",
        "WPS salary files prepared and submitted on time through your bank.",
        "إعداد ملفات نظام حماية الأجور وتقديمها في موعدها عبر البنك.",
      ),
      d(
        "End-of-Service Calculation",
        "احتساب مكافأة نهاية الخدمة",
        "Gratuity and final settlement calculated in line with UAE labour law.",
        "احتساب مكافأة نهاية الخدمة والتسوية النهائية وفق قانون العمل في الإمارات.",
      ),
    ],
  },
  {
    title: { en: "Business Advisory", ar: "الاستشارات الإدارية" },
    desc: {
      en: "Practical financial and business advice that helps you plan, grow and make confident decisions at every stage.",
      ar: "استشارات مالية وإدارية عملية تساعدك على التخطيط والنمو واتخاذ القرارات بثقة في كل مرحلة.",
    },
    details: [
      d(
        "Business Plans & Feasibility Studies",
        "خطط الأعمال ودراسات الجدوى",
        "Clear plans and feasibility studies for new ventures, expansion and funding applications.",
        "خطط واضحة ودراسات جدوى للمشاريع الجديدة والتوسع وطلبات التمويل.",
      ),
      d(
        "Financial & Cash-Flow Planning",
        "التخطيط المالي والتدفقات النقدية",
        "Forecasting and cash-flow management that keep your business healthy and funded.",
        "توقعات مالية وإدارة للتدفقات النقدية تحافظ على سلامة أعمالك وتوفر التمويل اللازم.",
      ),
      d(
        "Restructuring & Growth Support",
        "إعادة الهيكلة ودعم النمو",
        "Help reorganising your business, entering new markets and growing across borders.",
        "مساعدتك في إعادة تنظيم أعمالك ودخول أسواق جديدة والنمو عبر الحدود.",
      ),
    ],
  },
  {
    title: { en: "Accounting Software Support", ar: "دعم برامج المحاسبة" },
    desc: {
      en: "Setup, training and ongoing support for your accounting software, so your books stay accurate and your team works efficiently.",
      ar: "إعداد وتدريب ودعم مستمر لبرنامج المحاسبة الخاص بك، لتبقى سجلاتك دقيقة ويعمل فريقك بكفاءة.",
    },
    details: [
      d(
        "Software Setup & Configuration",
        "إعداد وتهيئة البرنامج",
        "Chart of accounts, VAT settings and users configured to fit your business.",
        "إعداد دليل الحسابات وإعدادات ضريبة القيمة المضافة والمستخدمين بما يناسب نشاطك.",
      ),
      d(
        "Data Migration",
        "نقل البيانات",
        "Your existing records moved safely into the new system without losing history.",
        "نقل سجلاتك الحالية بأمان إلى النظام الجديد دون فقدان السجل التاريخي.",
      ),
      d(
        "Staff Training & Ongoing Support",
        "تدريب الموظفين والدعم المستمر",
        "Hands-on training and quick help whenever your team has questions or issues.",
        "تدريب عملي ومساعدة سريعة كلما كان لدى فريقك أسئلة أو مشكلات.",
      ),
    ],
  },
];

const run = async () => {
  const { MONGODB_URI } = process.env;
  if (!MONGODB_URI) throw new Error("Set MONGODB_URI in .env");

  await mongoose.connect(MONGODB_URI);

  let created = 0;
  let skipped = 0;

  for (const s of SERVICES) {
    const exists = await Service.exists({ "title.en": s.title.en });
    if (exists) {
      console.log(`- skipped (already exists): ${s.title.en}`);
      skipped++;
      continue;
    }
    await Service.create({
      title: s.title,
      desc: s.desc,
      details: s.details.map((x, i) => {
        const key = DETAIL_IMAGES[s.title.en]?.[i];
        const url = key ? unsplash(key, 1200) : undefined;
        return { ...x, img: pick(url, MEDIA.detailImg) };
      }),
      iconImg: media(MEDIA.iconImg),
      cardImg: pick(SERVICE_IMAGES[s.title.en]?.cardImg, MEDIA.cardImg),
      mainImg: pick(SERVICE_IMAGES[s.title.en]?.mainImg, MEDIA.mainImg),
      bgImage: pick(SERVICE_IMAGES[s.title.en]?.bgImage, MEDIA.bgImage),
      bgVideo: media(MEDIA.bgVideo),
    });
    console.log(`+ created: ${s.title.en}`);
    created++;
  }

  console.log(`\nDone. Created ${created}, skipped ${skipped}.`);
  await mongoose.disconnect();
};

run().catch(async (e) => {
  console.error(e.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
