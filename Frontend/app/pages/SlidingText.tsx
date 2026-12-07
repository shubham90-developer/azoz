import React from "react";

type Localized = { en: string; ar: string };

// Static content: edit these values to change the sliding text
const VALUES: Localized[] = [
  { en: "ALTHARWANEYA INTERIOR SOLUTIONS", ar: "الثروانية" },
  { en: "ALTHARWANEYA INTERIOR SOLUTIONS", ar: "حلول تقنية المعلومات" },
  { en: "ALTHARWANEYA INTERIOR SOLUTIONS", ar: "الصيانة" },
  { en: "ALTHARWANEYA INTERIOR SOLUTIONS", ar: "العقارات" },
];

// Self-contained animation: no global CSS needed
const MARQUEE_CSS = `
.st-track {
  display: flex;
  flex-shrink: 0;
  min-width: 100%;
  will-change: transform;
  backface-visibility: hidden;
  transform: translate3d(0, 0, 0);
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  animation-duration: 200s;
}
.st-left  { animation-name: st-left; }
.st-right { animation-name: st-right; }
@keyframes st-left {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(-100%, 0, 0); }
}
@keyframes st-right {
  from { transform: translate3d(-100%, 0, 0); }
  to   { transform: translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .st-track { animation: none; }
}
`;

type StripProps = {
  text: string;
  outline?: boolean;
  direction?: "left" | "right";
};

const Strip = ({ text, outline = false, direction = "left" }: StripProps) => (
  // dir="ltr" keeps the marquee animation direction the same in Arabic
  <div dir="ltr" className="flex select-none overflow-hidden">
    {[0, 1].map((copy) => (
      <div
        key={copy}
        aria-hidden={copy === 1}
        className={`st-track ${direction === "left" ? "st-left" : "st-right"}`}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className="flex shrink-0 items-center gap-8 whitespace-nowrap pr-8 text-6xl font-black uppercase leading-tight sm:text-8xl"
          >
            <span
              className={
                outline
                  ? `text-transparent ${
                      i % 2
                        ? "[-webkit-text-stroke:2px_#c86b5b]"
                        : "[-webkit-text-stroke:2px_#0174ad]"
                    }`
                  : "bg-linear-to-r from-[#0174ad] via-[#c86b5b] via-25% to-[#c86b5b] bg-clip-text text-transparent"
              }
            >
              {text}
            </span>
            <span
              className={`size-3 rounded-full ${
                outline && i % 2 ? "bg-[#0174ad]" : "bg-[#c86b5b]"
              }`}
            />
          </span>
        ))}
      </div>
    ))}
  </div>
);

type SlidingTextProps = {
  /** Current site language. Replace with your locale hook if you use one. */
  locale?: "en" | "ar";
};

const SlidingText = ({ locale = "en" }: SlidingTextProps) => {
  const text = VALUES.map((v) => v[locale] || v.en).join(" · ");

  return (
    <section className="py-10">
      <style>{MARQUEE_CSS}</style>
      <Strip text={text} direction="left" />
      <Strip text={text} direction="right" outline />
    </section>
  );
};

export default SlidingText;
