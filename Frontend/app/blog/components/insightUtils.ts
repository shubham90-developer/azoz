import type {
  InsightField,
  InsightImage,
  Lang,
  Localized,
  LocalizedImage,
} from "@/store/insightsApi";

// Used when an insight has no cover image
export const FALLBACK_IMAGE = "/img/blog/1.webp";

/** Text in the visitor's language, falling back to English. Accepts plain strings too. */
export const pickText = (
  value: Localized | string | null | undefined,
  lang: Lang,
): string => {
  if (!value) return "";
  if (typeof value === "string") return value.trim();
  return (value[lang] || value.en || "").trim();
};

/** First image for the language, falling back to English. */
export const pickImage = (
  value: LocalizedImage | undefined,
  lang: Lang,
): InsightImage | null => value?.[lang]?.[0] ?? value?.en?.[0] ?? null;

/** Label of a select/multiselect option; falls back to the stored value. */
export const optionLabel = (
  fields: InsightField[] | undefined,
  key: string,
  value: string,
  lang: Lang,
): string => {
  const option = fields
    ?.find((f) => f.key === key)
    ?.options.find((o) => o.value === value);
  return option ? pickText(option.label, lang) : value;
};

/** "27 Aug 2026" (English) or the Arabic equivalent. UTC keeps server and browser output equal. */
export const formatDate = (
  iso: string | null | undefined,
  lang: Lang,
): string => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-AE" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

export const readTimeLabel = (
  minutes: number | undefined,
  lang: Lang,
): string => {
  if (!minutes) return "";
  return lang === "ar" ? `${minutes} دقيقة قراءة` : `${minutes} min read`;
};

// Keeps letters from any language, so Arabic titles still give a readable URL
export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

// /blog/<title>/<id>  e.g. /blog/command-centre-rollout/65a1f0c2...
export const insightHref = (title: string, id: string): string =>
  `/blog/${slugify(title) || "insight"}/${id}`;

/** Splits text into paragraphs at blank lines. */
export const toParagraphs = (text: string): string[] =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
