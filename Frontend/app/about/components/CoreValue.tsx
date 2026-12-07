import React from "react";
import type { IconType } from "react-icons";
import {
  LuShieldCheck,
  LuLightbulb,
  LuHandHelping,
  LuHeart,
  LuFlame,
  LuAward,
  LuArrowLeftRight,
} from "react-icons/lu";

type Value = {
  title: string;
  text: string;
  Icon: IconType;
};

const values: Value[] = [
  {
    title: "Quality",
    text: "We deliver premium operable wall systems and movable partitions using quality materials and reliable components.",
    Icon: LuAward,
  },
  {
    title: "Integrity",
    text: "We believe in honest communication, transparent processes, and building long-term relationships with every client.",
    Icon: LuShieldCheck,
  },
  {
    title: "Innovation",
    text: "We embrace modern partition technologies and innovative designs to create smarter, more flexible interior spaces.",
    Icon: LuLightbulb,
  },
  {
    title: "Precision",
    text: "Every partition solution is carefully planned, measured, and installed to ensure smooth operation and a perfect fit.",
    Icon: LuHandHelping,
  },
  {
    title: "Customer Focus",
    text: "We understand each project's unique requirements and provide tailored solutions that meet client expectations.",
    Icon: LuHeart,
  },
  {
    title: "Excellence",
    text: "We strive for excellence in every stage, from product selection and technical planning to installation and support.",
    Icon: LuFlame,
  },
  {
    title: "Reliability",
    text: "Our solutions are designed for durability, functionality, and dependable performance in demanding environments.",
    Icon: LuShieldCheck,
  },
  {
    title: "Flexibility",
    text: "We create adaptable spaces with movable and acoustic partition systems that make every area more versatile.",
    Icon: LuArrowLeftRight,
  },
];

const CoreValue = () => {
  return (
    <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-red-400" />
          Our Core Values
        </p>

        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          The Values That Shape Every Space We Create
        </h2>

        {/* Values grid */}
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ title, text, Icon }) => (
            <div
              key={title}
              className="group border-b border-slate-200 py-10 last:border-b-0 sm:pr-8 lg:nth-[n+5]:border-b-0"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-800 shadow-sm ring-1 ring-slate-200 transition-colors duration-300 group-hover:bg-[#0a1f5c] group-hover:text-white">
                <Icon
                  className="h-6 w-6"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </span>

              <h3 className="mt-6 text-base font-medium text-slate-900">
                {title}
              </h3>

              <p className="mt-3 max-w-[16rem] text-xs leading-relaxed text-slate-500">
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CoreValue;
