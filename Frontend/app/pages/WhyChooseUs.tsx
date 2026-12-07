import React from "react";
import {
  BsHeadset,
  BsClock,
  BsPatchCheck,
  BsShieldCheck,
} from "react-icons/bs";

const features = [
  { Icon: BsShieldCheck, label: "Engineering Excellence & Custom Design" },
  { Icon: BsClock, label: "Flexible Space Management Solutions" },
  { Icon: BsPatchCheck, label: "Advanced Operable Wall Systems" },
  { Icon: BsHeadset, label: "High STC Acoustic Performance" },
];

const WhyChooseUs = () => (
  <section className="w-full px-4 sm:px-6 lg:px-10 2xl:px-25">
    {/* Border + shadow only from sm up; none on mobile */}
    <div className="relative mx-auto max-w-screen-3xl overflow-hidden rounded-3xl bg-linear-to-r from-white via-white to-sky-50  ">
      {/* Image: fades toward bottom-left on mobile, toward the left on desktop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/home-banner/6.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute right-0 top-0 h-48 w-4/5 object-cover mask-[linear-gradient(to_bottom_left,#000_20%,transparent_55%)] sm:w-3/5 lg:inset-y-0 lg:h-full lg:w-[42%] lg:mask-[linear-gradient(to_left,#000_50%,transparent)]"
      />

      <div className="relative z-10 px-5 py-8 sm:px-8 lg:max-w-[62%] lg:py-10">
        <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-red-400" />
          Why Choose Us
        </p>

        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          A Behind-the-Scenes Look at Our Agency
        </h2>

        <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600">
          <p>
            ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE is one of
            the leading providers of Operable Wall Systems, Movable Partitions,
            and Acoustic Sliding Folding Partition Solutions across the UAE and
            GCC region. Backed by over 20 years of international expertise from
            AZOZ Operable Wall, we deliver innovative Flexible Space Management
            Solutions for hotels, banquet halls, conference rooms, offices,
            educational institutions, and commercial interiors.
          </p>
          <p>
            Our premium Acoustic Operable Wall Systems are engineered for
            Maximum Space Flexibility, Superior Sound Insulation, Seamless
            Operation, and Modern Architectural Integration. Combining advanced
            engineering, durable materials, and customized solutions, we create
            intelligent multifunctional spaces designed for performance,
            efficiency, and long-term reliability across the UAE market.
          </p>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {features.map(({ Icon, label }) => (
            <li
              key={label}
              className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-blue-50/90 px-3 py-5 text-center transition-colors hover:bg-blue-100/70"
            >
              <Icon className="h-7 w-7 text-blue-700" />
              <span className="text-sm font-semibold leading-snug text-slate-800">
                {label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default WhyChooseUs;
