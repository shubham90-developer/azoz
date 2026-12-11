import { Request, Response } from "express";
import { WorkProcess } from "./model";
import { updateWorkProcessSchema } from "./validation";
import { WorkProcessData } from "./interface";

// Default content, inserted only when the collection is empty.
// The Arabic text is a translation. Have a native speaker check it.
const DEFAULT_DATA: WorkProcessData = {
  label: { en: "Work Process", ar: "سير العمل" },
  watermark: { en: "Work Process", ar: "سير العمل" },
  title: {
    en: "How We Bring Your Ideas to Life",
    ar: "كيف نحوّل أفكارك إلى واقع",
  },
  description: {
    en: "A clear, three-step approach that keeps every project on track from the first plan to the final delivery.",
    ar: "نهج واضح من ثلاث خطوات يُبقي كل مشروع على المسار الصحيح، من الخطة الأولى حتى التسليم النهائي.",
  },
  stepLabel: { en: "Step", ar: "الخطوة" },
  steps: [
    {
      icon: "compass",
      title: { en: "Strategy And Planning", ar: "التخطيط والاستراتيجية" },
      text: {
        en: "Comprehensive strategy and planning services for efficient project execution and success.",
        ar: "خدمات استراتيجية وتخطيط شاملة لتنفيذ المشاريع بكفاءة وتحقيق النجاح.",
      },
    },
    {
      icon: "lightbulb",
      title: { en: "Concept Design", ar: "التصميم المفاهيمي" },
      text: {
        en: "Turning visions into reality through innovative and thoughtful concept design.",
        ar: "تحويل الرؤى إلى واقع عبر تصميم مفاهيمي مبتكر ومدروس.",
      },
    },
    {
      icon: "ruler",
      title: { en: "Design Development", ar: "تطوير التصميم" },
      text: {
        en: "Transforming design concepts into detailed solutions ready for execution and delivery.",
        ar: "تحويل المفاهيم التصميمية إلى حلول مفصلة جاهزة للتنفيذ والتسليم.",
      },
    },
  ],
};

// Returns the single document, creating it on first use
const getOrCreate = async () => {
  const existing = await WorkProcess.findOne();
  if (existing) return existing;
  return WorkProcess.create(DEFAULT_DATA);
};

// GET /api/work-process  (public)
export const getWorkProcess = async (_req: Request, res: Response) => {
  try {
    const data = await getOrCreate();
    res.status(200).json({ status: "success", data });
  } catch (error: any) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

// PATCH /api/work-process  (JSON body)
export const updateWorkProcess = async (req: Request, res: Response) => {
  try {
    const parsed = updateWorkProcessSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        status: "error",
        message: parsed.error.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join(", "),
      });
      return;
    }

    const doc = await getOrCreate();
    doc.set(parsed.data);
    await doc.save();

    res.status(200).json({ status: "success", data: doc });
  } catch (error: any) {
    res.status(500).json({ status: "error", message: error.message });
  }
};
