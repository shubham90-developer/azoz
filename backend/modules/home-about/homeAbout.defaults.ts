// Content inserted the first time the About block is read.
// It matches the text that is hardcoded in Frontend/app/pages/AboutUs.tsx,
// so the home page looks the same before anything is edited in the admin.
//
// The Arabic text is a draft translation. Have a native speaker review it,
// then edit it in the admin (no code change needed).
import type { IHomeAboutSeed } from "./homeAbout.interface";

export const makeDefaultHomeAbout = (): IHomeAboutSeed => ({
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
