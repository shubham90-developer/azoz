export const englishDefaults = {
  "eyebrow": "Contact us",
  "heading": "We love to hear from you, say hi & get in touch",
  "description": "We'd love to hear from you. Get in touch with our team for expert advice, project support, customised solutions, or any questions about our services and products.",
  "address": "Business Bay, Dubai, United Arab Emirates",
  "email": "info@yourcompany.com",
  "phone": "+971 50 000 0000",
  "mapEmbedUrl": "https://maps.google.com/maps?q=Business%20Bay%2C%20Dubai%2C%20United%20Arab%20Emirates&z=14&output=embed",
  "locationLabel": "Location",
  "emailLabel": "Email address",
  "phoneLabel": "Contact no.",
  "formTitle": "Leave a message",
  "formDescription": "Leave us a message and our team will get back to you promptly. We're here to answer your questions, discuss your project, and provide expert guidance.",
  "submitLabel": "Get my free quotation",
  "successMessage": "Your quotation request has been submitted.",
  "sections": [
    "Contact information",
    "Project information",
    "Opening dimensions",
    "Project timeline",
    "Upload drawings & photos"
  ],
  "fields": {
    "fullName": {
      "label": "Full name",
      "placeholder": "Your full name",
      "required": true
    },
    "companyName": {
      "label": "Company name",
      "placeholder": "Your company",
      "required": false
    },
    "mobile": {
      "label": "Mobile number",
      "placeholder": "+971 50 000 0000",
      "required": true
    },
    "email": {
      "label": "Email address",
      "placeholder": "you@example.com",
      "required": true
    },
    "location": {
      "label": "Project location",
      "placeholder": "Select project location",
      "required": true
    },
    "projectType": {
      "label": "Project type",
      "placeholder": "Select project type",
      "required": true
    },
    "operableWallSystem": {
      "label": "Operable wall system",
      "placeholder": "Select system",
      "required": false
    },
    "width": {
      "label": "Opening width (m)",
      "placeholder": "0.00",
      "required": false
    },
    "height": {
      "label": "Opening height (m)",
      "placeholder": "0.00",
      "required": false
    },
    "area": {
      "label": "Estimated area (m²)",
      "placeholder": "0.00",
      "required": false
    },
    "timeline": {
      "label": "When do you need it?",
      "placeholder": "Select timeline",
      "required": false
    },
    "floorPlan": {
      "label": "Floor plan / PDF / CAD",
      "placeholder": "",
      "required": false
    },
    "sitePhotos": {
      "label": "Site photos",
      "placeholder": "",
      "required": false
    },
    "details": {
      "label": "Additional project details",
      "placeholder": "Tell us more about your project",
      "required": false
    }
  },
  "options": {
    "location": [
      "Abu Dhabi",
      "Dubai",
      "Sharjah",
      "Ajman",
      "Ras Al Khaimah",
      "Fujairah",
      "Al Ain"
    ],
    "projectType": [
      "Commercial",
      "Hospitality",
      "Education",
      "Residential",
      "Industrial"
    ],
    "operableWallSystem": [
      "Manual operable wall",
      "Motorised operable wall",
      "Glass operable wall",
      "Acoustic sliding partition"
    ],
    "timeline": [
      "Immediate requirement",
      "Within 1 month",
      "1 to 3 months",
      "Planning stage"
    ]
  }
};

export const arabicDefaults: typeof englishDefaults = {
 ...englishDefaults,
 eyebrow: "اتصل بنا", heading: "يسعدنا التواصل معك", description: "تواصل مع فريقنا للحصول على المشورة والدعم والحلول المخصصة.",
 address: "الخليج التجاري، دبي، الإمارات العربية المتحدة", locationLabel: "الموقع", emailLabel: "البريد الإلكتروني", phoneLabel: "رقم الاتصال",
 formTitle: "اترك رسالة", formDescription: "أرسل لنا رسالة وسيتواصل معك فريقنا قريباً لمناقشة مشروعك.", submitLabel: "احصل على عرض سعر مجاني", successMessage: "تم إرسال طلب عرض السعر بنجاح.",
 sections: ["معلومات الاتصال", "معلومات المشروع", "أبعاد الفتحة", "الجدول الزمني للمشروع", "تحميل الرسومات والصور"],
 fields: Object.fromEntries(Object.entries(englishDefaults.fields).map(([key,field])=> {
 const translations: Record<string,string[]> = {fullName:["الاسم الكامل","اسمك الكامل"],companyName:["اسم الشركة","شركتك"],mobile:["رقم الهاتف",field.placeholder],email:["البريد الإلكتروني",field.placeholder],location:["موقع المشروع","اختر موقع المشروع"],projectType:["نوع المشروع","اختر نوع المشروع"],operableWallSystem:["نظام الجدران المتحركة","اختر النظام"],width:["عرض الفتحة (م)","0.00"],height:["ارتفاع الفتحة (م)","0.00"],area:["المساحة التقديرية (م²)","0.00"],timeline:["متى تحتاج إليه؟","اختر الموعد"],floorPlan:["مخطط / PDF / CAD",""],sitePhotos:["صور الموقع",""],details:["تفاصيل إضافية","أخبرنا المزيد عن مشروعك"]};
 return [key,{...field,label:translations[key][0],placeholder:translations[key][1]}];
 })) as typeof englishDefaults.fields,
 options: {location:["أبوظبي","دبي","الشارقة","عجمان","رأس الخيمة","الفجيرة","العين"],projectType:["تجاري","ضيافة","تعليم","سكني","صناعي"],operableWallSystem:["جدار متحرك يدوي","جدار متحرك آلي","جدار زجاجي متحرك","فاصل صوتي منزلق"],timeline:["فوري","خلال شهر","من شهر إلى ثلاثة أشهر","مرحلة التخطيط"]}
};
export const defaults = { ...englishDefaults, ar: arabicDefaults, catalogueLabel: {en:"Download catalogue",ar:"تحميل الكتالوج"}, catalogue: {en:null,ar:null} };
