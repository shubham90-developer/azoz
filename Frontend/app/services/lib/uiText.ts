import type { Lang } from "@/store/servicesApi";

// Fixed interface labels that are not managed from the admin panel
export const SERVICE_UI_TEXT = {
  en: {
    loadError: "We couldn't load this content. Please try again later.",
    noServices: "No services are available right now.",
    notFound: "This service could not be found.",
    backToServices: "Back to all services",
    stillHaveQuestions: "Still have questions?",
    consultation: "Talk to our team for a free consultation.",
    contactUs: "Contact us",
    call: "Call",
  },
  ar: {
    loadError: "تعذّر تحميل المحتوى. يرجى المحاولة لاحقاً.",
    noServices: "لا توجد خدمات متاحة حالياً.",
    notFound: "لم يتم العثور على هذه الخدمة.",
    backToServices: "العودة إلى جميع الخدمات",
    stillHaveQuestions: "هل لديك أسئلة أخرى؟",
    consultation: "تحدّث مع فريقنا للحصول على استشارة مجانية.",
    contactUs: "تواصل معنا",
    call: "اتصل",
  },
} satisfies Record<Lang, Record<string, string>>;

export const uiText = (lang: Lang) => SERVICE_UI_TEXT[lang];

// "+971 2 517 5127" -> "tel:+97125175127"
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
