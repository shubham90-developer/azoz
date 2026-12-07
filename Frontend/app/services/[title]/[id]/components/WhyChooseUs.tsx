import type { IconType } from "react-icons";
import {
  LuAward,
  LuClipboardList,
  LuGlobe,
  LuSearch,
  LuSettings2,
  LuVolume2,
} from "react-icons/lu";

const steps: { icon: IconType; title: string; text: string }[] = [
  {
    icon: LuSearch,
    title: "We Challenge All Brands in Quality and Competitive Pricing",
    text: "Our commitment is to deliver superior operable wall solutions that compete with leading international brands while maintaining highly competitive pricing throughout the UAE.",
  },
  {
    icon: LuClipboardList,
    title: "Engineering Excellence",
    text: "Every project is designed and installed according to international standards.",
  },
  {
    icon: LuAward,
    title: "Specialized Operable Wall Expertise",
    text: "Focused exclusively on advanced space management and acoustic partition solutions.",
  },
  {
    icon: LuVolume2,
    title: "Premium Acoustic Performance",
    text: "Up to 55dB sound insulation for enhanced privacy and functionality.",
  },
  {
    icon: LuGlobe,
    title: "UAE-Wide Installation Support",
    text: "Professional project management and installation services across Abu Dhabi and all Emirates.",
  },
  {
    icon: LuSettings2,
    title: "Customized Solutions",
    text: "Every system is tailored to project requirements and architectural specifications.",
  },
];

const WhyChooseUs = () => (
  <section className="relative overflow-hidden bg-[#0a1f5c] py-16 sm:py-24">
    {/* background glows + grid */}
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-blue-500/30 blur-3xl" />
      <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-red-400/15 blur-3xl" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse at center, black 0%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 0%, transparent 75%)",
        }}
      />
    </div>

    <div className="relative mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10 2xl:px-25">
      <div className="mx-auto max-w-3xl text-center">
        <p className="flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-widest text-red-400 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-red-400" />
          Why Choose Us
          <span className="h-0.5 w-8 rounded-full bg-red-400" />
        </p>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
          Why Choose ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE?
        </h2>
      </div>

      <ol className="mt-16 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li
            key={title}
            className="group relative overflow-visible rounded-3xl border border-white/10 bg-white/5 p-6 pt-12 backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-red-400/40 hover:bg-white/10"
          >
            {/* icon badge sitting on the top edge */}
            <span className="absolute -top-7 left-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-400 text-[#0a1f5c] shadow-lg shadow-red-400/30 transition-transform duration-300 group-hover:rotate-6">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>

            {/* big faded number (bottom right, so it never covers the title) */}
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-2 right-5 text-6xl font-black leading-none text-white/10 transition-colors group-hover:text-red-400/25"
            >
              {String(i + 1).padStart(2, "0")}
            </span>

            <h3 className="text-lg font-semibold leading-snug text-white">
              {title}
            </h3>
            <p className="mt-2 pb-8 text-sm leading-relaxed text-blue-100/70">
              {text}
            </p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default WhyChooseUs;
