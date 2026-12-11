// Usage: npm run seed:services   (reads MONGODB_URI from .env)
// Creates the 7 city services in English + Arabic, matching modules/services/model.ts.
// Safe to re-run: a service whose slug already exists is skipped,
// so nothing you edited or uploaded later is overwritten.
//
// The Arabic text is a translation. Have a native speaker check it.
import "dotenv/config";
import mongoose from "mongoose";
import {
  ILocalizedMedia,
  ILocalizedString,
  ServiceMediaData,
  ServiceTextData,
} from "../modules/services/interface";
import { Service } from "../modules/services/model";

type L = ILocalizedString;

const l = (en: string, ar: string): L => ({ en, ar });

// Local images from the frontend's /public folder. Replace them later from the admin panel.
const img = (url: string): ILocalizedMedia => ({
  en: [{ url, publicId: "" }],
  ar: [{ url, publicId: "" }],
});

const BRAND = l(
  "ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE",
  "الثروانية للحلول الداخلية – عزوز للجدران المتحركة الإمارات",
);

/* ------------------------------------------------------------------ */
/*  Per-city data                                                      */
/* ------------------------------------------------------------------ */

type City = {
  slug: string;
  n: number; // image number: /img/services/s<n>.webp
  en: string;
  ar: string;
  icon: ServiceTextData["card"]["icon"];
  cardDesc: L;
  places: L[]; // areas shown under "Areas We Serve"
  overviewP2: L;
};

const CITIES: City[] = [
  {
    slug: "operable-wall-abu-dhabi",
    n: 1,
    en: "Abu Dhabi",
    ar: "أبوظبي",
    icon: "landmark",
    cardDesc: l(
      "Advanced operable wall systems in Abu Dhabi for hotels, offices, and commercial spaces.",
      "أنظمة جدران متحركة متقدمة في أبوظبي للفنادق والمكاتب والمساحات التجارية.",
    ),
    places: [l("Abu Dhabi", "أبوظبي")],
    overviewP2: l(
      "We proudly serve clients throughout Abu Dhabi and surrounding areas.",
      "نفخر بخدمة عملائنا في جميع أنحاء أبوظبي والمناطق المحيطة بها.",
    ),
  },
  {
    slug: "operable-wall-dubai",
    n: 2,
    en: "Dubai",
    ar: "دبي",
    icon: "building",
    cardDesc: l(
      "Smart operable wall installations in Dubai for modern space management needs.",
      "تركيبات جدران متحركة ذكية في دبي لتلبية احتياجات إدارة المساحات الحديثة.",
    ),
    places: [l("Dubai", "دبي")],
    overviewP2: l(
      "We proudly serve clients throughout Dubai and surrounding areas.",
      "نفخر بخدمة عملائنا في جميع أنحاء دبي والمناطق المحيطة بها.",
    ),
  },
  {
    slug: "operable-wall-sharjah",
    n: 3,
    en: "Sharjah",
    ar: "الشارقة",
    icon: "library",
    cardDesc: l(
      "Flexible and acoustic operable wall solutions tailored for Sharjah businesses.",
      "حلول جدران متحركة مرنة وعازلة للصوت مصممة خصيصًا لأعمال الشارقة.",
    ),
    places: [l("Sharjah", "الشارقة")],
    overviewP2: l(
      "We proudly serve clients throughout Sharjah and surrounding areas.",
      "نفخر بخدمة عملائنا في جميع أنحاء الشارقة والمناطق المحيطة بها.",
    ),
  },
  {
    slug: "operable-wall-ajman",
    n: 4,
    en: "Ajman",
    ar: "عجمان",
    icon: "anchor",
    cardDesc: l(
      "Premium operable wall solutions in Ajman, delivering flexible space management and acoustic performance.",
      "حلول جدران متحركة فاخرة في عجمان توفر إدارة مرنة للمساحات وأداءً صوتيًا عاليًا.",
    ),
    places: [
      l("Ajman City", "مدينة عجمان"),
      l("Al Nuaimiya", "النعيمية"),
      l("Al Rashidiya", "الراشدية"),
      l("Al Jurf", "الجرف"),
      l("Al Mowaihat", "المويهات"),
      l("Al Rawda", "الروضة"),
    ],
    overviewP2: l(
      "We proudly serve clients throughout Ajman, including Al Nuaimiya, Al Rashidiya, Al Jurf, Al Mowaihat, Al Rawda, and surrounding areas.",
      "نفخر بخدمة عملائنا في جميع أنحاء عجمان، بما في ذلك النعيمية والراشدية والجرف والمويهات والروضة والمناطق المحيطة بها.",
    ),
  },
  {
    slug: "operable-wall-ras-al-khaimah",
    n: 5,
    en: "Ras Al Khaimah",
    ar: "رأس الخيمة",
    icon: "mountain",
    cardDesc: l(
      "Premium operable wall solutions in Ras Al Khaimah, offering flexible space management and acoustic privacy.",
      "حلول جدران متحركة فاخرة في رأس الخيمة توفر إدارة مرنة للمساحات وخصوصية صوتية.",
    ),
    places: [l("Ras Al Khaimah", "رأس الخيمة")],
    overviewP2: l(
      "We proudly serve clients throughout Ras Al Khaimah and surrounding areas.",
      "نفخر بخدمة عملائنا في جميع أنحاء رأس الخيمة والمناطق المحيطة بها.",
    ),
  },
  {
    slug: "operable-wall-fujairah",
    n: 6,
    en: "Fujairah",
    ar: "الفجيرة",
    icon: "waves",
    cardDesc: l(
      "Premium operable wall solutions in Fujairah, delivering flexible space management and acoustic performance.",
      "حلول جدران متحركة فاخرة في الفجيرة توفر إدارة مرنة للمساحات وأداءً صوتيًا عاليًا.",
    ),
    places: [l("Fujairah", "الفجيرة")],
    overviewP2: l(
      "We proudly serve clients throughout Fujairah and surrounding areas.",
      "نفخر بخدمة عملائنا في جميع أنحاء الفجيرة والمناطق المحيطة بها.",
    ),
  },
  {
    slug: "operable-wall-al-ain",
    n: 7,
    en: "Al Ain",
    ar: "العين",
    icon: "sprout",
    cardDesc: l(
      "Premium operable wall solutions in Al Ain, providing flexible space management and acoustic privacy.",
      "حلول جدران متحركة فاخرة في العين توفر إدارة مرنة للمساحات وخصوصية صوتية.",
    ),
    places: [l("Al Ain", "العين")],
    overviewP2: l(
      "We proudly serve clients throughout Al Ain and surrounding areas.",
      "نفخر بخدمة عملائنا في جميع أنحاء العين والمناطق المحيطة بها.",
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Content shared by every city                                       */
/* ------------------------------------------------------------------ */

const APPLICATIONS: L[] = [
  l("Hotels", "الفنادق"),
  l("Exhibition Centers", "مراكز المعارض"),
  l("Conference Centers", "مراكز المؤتمرات"),
  l("Restaurants", "المطاعم"),
  l("Corporate Offices", "مكاتب الشركات"),
  l("Auditoriums", "القاعات الكبرى"),
  l("Educational Institutions", "المؤسسات التعليمية"),
  l("Government Facilities", "المنشآت الحكومية"),
  l("Banquet Halls", "قاعات الولائم"),
  l("Community Centers", "المراكز المجتمعية"),
  l("Wedding Venues", "قاعات الأفراح"),
];

const FEATURES_LABEL = l("Features", "المميزات");
const SYSTEMS_HEADING = l(
  "Our Operable Wall Systems",
  "أنظمة الجدران المتحركة لدينا",
);

// `name` is the whole bold lead-in; the frontend shows `name` + " " + `text`.
const SYSTEM_TYPES: ServiceTextData["systemTypes"] = [
  {
    heading: SYSTEMS_HEADING,
    name: l(
      "The Type 100 Operable Wall System",
      "نظام الجدار المتحرك من النوع 100",
    ),
    text: l(
      "is designed for commercial applications requiring reliable room division, smooth panel movement, and excellent acoustic performance.",
      "مصمم للتطبيقات التجارية التي تتطلب فصلًا موثوقًا للغرف وحركة سلسة للألواح وأداءً صوتيًا ممتازًا.",
    ),
    featuresLabel: FEATURES_LABEL,
    features: [
      l("Up to 35dB Acoustic Performance", "أداء صوتي يصل إلى 35 ديسيبل"),
      l("High-Density Acoustic Core", "قلب صوتي عالي الكثافة"),
      l("Smooth Sliding Track System", "نظام مسار انزلاقي سلس"),
      l("Fire-Resistant Materials", "مواد مقاومة للحريق"),
      l("Custom Finishes Available", "تشطيبات مخصصة متاحة"),
      l("Durable Aluminum Frame Construction", "هيكل متين من الألومنيوم"),
      l("Suitable for Large Open Spaces", "مناسب للمساحات المفتوحة الكبيرة"),
    ],
  },
  {
    heading: SYSTEMS_HEADING,
    name: l(
      "The Type 200 Operable Wall System",
      "نظام الجدار المتحرك من النوع 200",
    ),
    text: l(
      "is ideal for projects requiring enhanced structural strength and superior acoustic separation.",
      "مثالي للمشاريع التي تتطلب قوة إنشائية معززة وعزلًا صوتيًا فائقًا.",
    ),
    featuresLabel: FEATURES_LABEL,
    features: [
      l("Up to 45dB Acoustic Performance", "أداء صوتي يصل إلى 45 ديسيبل"),
      l("Heavy-Duty Panel Construction", "ألواح بتصميم شديد التحمل"),
      l("High-Density Acoustic Core", "قلب صوتي عالي الكثافة"),
      l("Precision Engineering", "هندسة دقيقة"),
      l("Premium Architectural Finishes", "تشطيبات معمارية فاخرة"),
      l("Long-Term Durability", "متانة طويلة الأمد"),
      l(
        "Commercial and Hospitality Applications",
        "مناسب للتطبيقات التجارية وقطاع الضيافة",
      ),
    ],
  },
];

const BENEFITS: ServiceTextData["benefits"] = {
  heading: l(
    "Benefits Of Operable Wall Systems",
    "فوائد أنظمة الجدران المتحركة",
  ),
  items: [
    {
      icon: "layout-grid",
      title: l("Flexible Space Utilization", "مرونة استخدام المساحة"),
      text: l(
        "Quickly transform a large room into multiple functional areas.",
        "حوّل غرفة كبيرة بسرعة إلى عدة مناطق وظيفية.",
      ),
    },
    {
      icon: "volume",
      title: l("Improved Acoustic Control", "تحكم صوتي محسّن"),
      text: l(
        "Reduce sound transfer between adjacent spaces with acoustic ratings up to 55dB.",
        "قلّل انتقال الصوت بين المساحات المتجاورة بتصنيفات صوتية تصل إلى 55 ديسيبل.",
      ),
    },
    {
      icon: "piggy-bank",
      title: l("Cost-Effective Space Management", "إدارة اقتصادية للمساحات"),
      text: l(
        "Maximize existing floor space without expensive structural modifications.",
        "استفد إلى أقصى حد من المساحة المتاحة دون تعديلات إنشائية مكلفة.",
      ),
    },
    {
      icon: "paintbrush",
      title: l("Modern Aesthetics", "جماليات عصرية"),
      text: l(
        "Available in various finishes to complement interior designs.",
        "متوفر بتشطيبات متنوعة تتناسب مع التصاميم الداخلية.",
      ),
    },
    {
      icon: "repeat",
      title: l("Efficient Room Conversion", "تحويل سريع للغرف"),
      text: l(
        "Convert conference halls, meeting rooms, banquet spaces, and educational facilities in minutes.",
        "حوّل قاعات المؤتمرات وغرف الاجتماعات ومساحات الولائم والمرافق التعليمية في دقائق.",
      ),
    },
  ],
};

const WHY_CHOOSE_US: ServiceTextData["whyChooseUs"] = {
  label: l("Why Choose Us", "لماذا تختارنا"),
  heading: l(
    "Why Choose ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE?",
    "لماذا تختار الثروانية للحلول الداخلية – عزوز للجدران المتحركة الإمارات؟",
  ),
  items: [
    {
      icon: "search",
      title: l(
        "We Challenge All Brands in Quality and Competitive Pricing",
        "نتحدى جميع العلامات التجارية في الجودة والأسعار التنافسية",
      ),
      text: l(
        "Our commitment is to deliver superior operable wall solutions that compete with leading international brands while maintaining highly competitive pricing throughout the UAE.",
        "التزامنا هو تقديم حلول جدران متحركة متفوقة تنافس العلامات العالمية الرائدة مع الحفاظ على أسعار تنافسية للغاية في جميع أنحاء الإمارات.",
      ),
    },
    {
      icon: "clipboard-list",
      title: l("Engineering Excellence", "التميز الهندسي"),
      text: l(
        "Every project is designed and installed according to international standards.",
        "يتم تصميم وتركيب كل مشروع وفق المعايير الدولية.",
      ),
    },
    {
      icon: "award",
      title: l(
        "Specialized Operable Wall Expertise",
        "خبرة متخصصة في الجدران المتحركة",
      ),
      text: l(
        "Focused exclusively on advanced space management and acoustic partition solutions.",
        "نركز حصريًا على حلول إدارة المساحات المتقدمة والفواصل الصوتية.",
      ),
    },
    {
      icon: "volume",
      title: l("Premium Acoustic Performance", "أداء صوتي متميز"),
      text: l(
        "Up to 55dB sound insulation for enhanced privacy and functionality.",
        "عزل صوتي يصل إلى 55 ديسيبل لخصوصية ووظيفية أفضل.",
      ),
    },
    {
      icon: "globe",
      title: l(
        "UAE-Wide Installation Support",
        "دعم التركيب في جميع أنحاء الإمارات",
      ),
      text: l(
        "Professional project management and installation services across Abu Dhabi and all Emirates.",
        "خدمات إدارة المشاريع والتركيب الاحترافية في أبوظبي وجميع الإمارات.",
      ),
    },
    {
      icon: "settings",
      title: l("Customized Solutions", "حلول مخصصة"),
      text: l(
        "Every system is tailored to project requirements and architectural specifications.",
        "يتم تصميم كل نظام وفق متطلبات المشروع والمواصفات المعمارية.",
      ),
    },
  ],
};

// The old seed reused cleaning-service FAQs. These are about operable walls and
// only repeat facts already on the page. Edit them in the admin panel.
const FAQ: ServiceTextData["faq"] = {
  label: l("FAQ", "الأسئلة الشائعة"),
  heading: l("Frequently asked questions", "الأسئلة المتكررة"),
  description: l(
    "Everything you need to know about our operable wall systems. Can't find your answer? We're happy to help.",
    "كل ما تحتاج إلى معرفته عن أنظمة الجدران المتحركة لدينا. لم تجد إجابتك؟ يسعدنا مساعدتك.",
  ),
  items: [
    {
      question: l(
        "How much sound insulation do operable walls provide?",
        "ما مقدار العزل الصوتي الذي توفره الجدران المتحركة؟",
      ),
      answer: l(
        "It depends on the system. Type 100 offers up to 35dB and Type 200 up to 45dB, and our systems reach up to 55dB for projects that need maximum privacy.",
        "يعتمد ذلك على النظام. يوفر النوع 100 عزلًا يصل إلى 35 ديسيبل والنوع 200 يصل إلى 45 ديسيبل، وتصل أنظمتنا إلى 55 ديسيبل للمشاريع التي تتطلب أقصى درجات الخصوصية.",
      ),
    },
    {
      question: l("Can the walls be customised?", "هل يمكن تخصيص الجدران؟"),
      answer: l(
        "Yes. Every system is tailored to project requirements and architectural specifications, with custom finishes available.",
        "نعم. يتم تصميم كل نظام وفق متطلبات المشروع والمواصفات المعمارية، مع توفر تشطيبات مخصصة.",
      ),
    },
    {
      question: l(
        "Do you provide installation across the UAE?",
        "هل تقدمون خدمات التركيب في جميع أنحاء الإمارات؟",
      ),
      answer: l(
        "Yes. We provide project management and installation services across Abu Dhabi and all Emirates.",
        "نعم. نقدم خدمات إدارة المشاريع والتركيب في أبوظبي وجميع الإمارات.",
      ),
    },
    {
      question: l(
        "Are the materials fire-resistant?",
        "هل المواد مقاومة للحريق؟",
      ),
      answer: l(
        "Our Type 100 system uses fire-resistant materials. Contact our team to discuss the requirements of your project.",
        "يستخدم نظام النوع 100 لدينا مواد مقاومة للحريق. تواصل مع فريقنا لمناقشة متطلبات مشروعك.",
      ),
    },
  ],
};

/* ------------------------------------------------------------------ */
/*  Build one service document                                         */
/* ------------------------------------------------------------------ */

const build = (c: City, order: number): ServiceTextData & ServiceMediaData => ({
  slug: c.slug,
  order,
  isActive: true,

  card: {
    title: l("Operable Wall", "جدار متحرك"),
    tagline: l(c.en, c.ar),
    description: c.cardDesc,
    icon: c.icon,
  },

  hero: {
    eyebrow: l("ALTHARWANEYA INTERIOR SOLUTIONS", "الثروانية للحلول الداخلية"),
    heading: l(
      `Operable Wall ${c.en} | Movable Wall Systems & Acoustic Partitions UAE`,
      `جدار متحرك ${c.ar} | أنظمة الجدران المتحركة والفواصل الصوتية في الإمارات`,
    ),
    paragraph: l(
      `Looking for Operable Wall ${c.en} solutions? ${BRAND.en} provides Type 100 and Type 200 operable wall systems with up to 55dB acoustic performance for hotels, conference rooms, banquet halls, offices, and commercial spaces across ${c.en}.`,
      `هل تبحث عن حلول الجدران المتحركة في ${c.ar}؟ توفر ${BRAND.ar} أنظمة الجدران المتحركة من النوع 100 والنوع 200 بأداء صوتي يصل إلى 55 ديسيبل للفنادق وقاعات المؤتمرات وقاعات الولائم والمكاتب والمساحات التجارية في ${c.ar}.`,
    ),
    contactButtonLabel: l("Contact Us", "اتصل بنا"),
    contactButtonHref: "/contact",
    phone: "+971 2 517 5127",
  },

  overview: {
    heading: l("Overview", "نظرة عامة"),
    paragraphs: [
      l(
        `${BRAND.en} delivers premium operable wall systems in ${c.en}, helping businesses create flexible and multifunctional spaces without permanent construction.`,
        `تقدم ${BRAND.ar} أنظمة جدران متحركة فاخرة في ${c.ar}، تساعد الشركات على إنشاء مساحات مرنة ومتعددة الوظائف دون الحاجة إلى بناء دائم.`,
      ),
      c.overviewP2,
    ],
  },

  whatIs: {
    heading: l("What Is An Operable Wall?", "ما هو الجدار المتحرك؟"),
    text: l(
      "An operable wall is a movable partition system designed to divide large spaces into smaller spaces whenever required. Unlike fixed walls, operable walls can be opened, stacked, and repositioned to adapt to changing space requirements. Our operable wall systems are widely used in:",
      "الجدار المتحرك هو نظام فواصل متحركة مصمم لتقسيم المساحات الكبيرة إلى مساحات أصغر عند الحاجة. وعلى عكس الجدران الثابتة، يمكن فتح الجدران المتحركة وتكديسها وإعادة وضعها لتتكيف مع متطلبات المساحة المتغيرة. تُستخدم أنظمة الجدران المتحركة لدينا على نطاق واسع في:",
    ),
    applications: APPLICATIONS,
  },

  systemTypes: SYSTEM_TYPES,
  benefits: BENEFITS,

  places: {
    label: l(`Areas We Serve in ${c.en}`, `المناطق التي نخدمها في ${c.ar}`),
    heading: l(
      "We provide operable wall installation services throughout:",
      "نقدم خدمات تركيب الجدران المتحركة في جميع أنحاء:",
    ),
    places: c.places,
  },

  whyChooseUs: WHY_CHOOSE_US,
  faq: FAQ,

  seo: {
    metaTitle: l(
      `Operable Wall ${c.en} | Movable Partitions & Acoustic Walls UAE`,
      `جدار متحرك ${c.ar} | فواصل متحركة وجدران صوتية في الإمارات`,
    ),
    metaDescription: l(
      `Premium operable wall systems in ${c.en} by ${BRAND.en}. Movable partitions and acoustic sliding folding walls for hotels, offices and commercial spaces.`,
      `أنظمة جدران متحركة فاخرة في ${c.ar} من ${BRAND.ar}. فواصل متحركة وجدران صوتية منزلقة قابلة للطي للفنادق والمكاتب والمساحات التجارية.`,
    ),
  },

  // media
  cardImage: img(`/img/services/s${c.n}.webp`),
  heroImage: img(`/img/services/s${c.n}.webp`),
  overviewPhotos: [
    {
      image: img("/img/services/s1.webp"),
      alt: l(
        `Meeting room with acoustic operable wall in ${c.en}`,
        `قاعة اجتماعات بجدار متحرك عازل للصوت في ${c.ar}`,
      ),
    },
    {
      image: img("/img/services/s2.webp"),
      alt: l(
        `Glass operable partition in a conference room in ${c.en}`,
        `فاصل متحرك زجاجي في قاعة مؤتمرات في ${c.ar}`,
      ),
    },
  ],
  seoImage: { en: [], ar: [] },
});

/* ------------------------------------------------------------------ */
/*  Run                                                                */
/* ------------------------------------------------------------------ */

export async function seedServices() {
  for (let i = 0; i < CITIES.length; i++) {
    const city = CITIES[i];

    if (await Service.exists({ slug: city.slug })) {
      console.log(`Skipped ${city.slug}`);
      continue;
    }

    // create() runs the schema validation (icons, required en/ar, ...) before saving
    await Service.create(build(city, i + 1));
    console.log(`Created ${city.slug}`);
  }
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");

  try {
    await mongoose.connect(uri);
    await seedServices();
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
