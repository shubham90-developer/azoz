import Link from "next/link";
import type { IconType } from "react-icons";
import { BsArrowUpRight } from "react-icons/bs";
import {
  LuBedDouble,
  LuBuilding2,
  LuFactory,
  LuGraduationCap,
  LuHeartPulse,
  LuShoppingBag,
} from "react-icons/lu";

type Industry = {
  id: string;
  title: string;
  text: string;
  icon: IconType;
  image: string;
};

// Put photos in /public/images/industries/ (or change the paths below).
const industries: Industry[] = [
  {
    id: "1",
    title: "Corporate Offices",
    text: "Workspaces that run smoothly",
    icon: LuBuilding2,
    image: "/images/industries/corporate-offices.jpg",
  },
  {
    id: "2",
    title: "Healthcare",
    text: "Hospitals & clinics",
    icon: LuHeartPulse,
    image: "/images/industries/healthcare.jpg",
  },
  {
    id: "3",
    title: "Education",
    text: "Schools & campuses",
    icon: LuGraduationCap,
    image: "/images/industries/education.jpg",
  },
  {
    id: "4",
    title: "Manufacturing",
    text: "Plants & warehouses",
    icon: LuFactory,
    image: "/images/industries/manufacturing.jpg",
  },
  {
    id: "5",
    title: "Retail & Malls",
    text: "High-footfall spaces",
    icon: LuShoppingBag,
    image: "/images/industries/retail-malls.jpg",
  },
  {
    id: "6",
    title: "Hospitality",
    text: "Hotels & resorts",
    icon: LuBedDouble,
    image: "/images/industries/hospitality.jpg",
  },
];

const Industries = () => (
  <section className="bg-slate-50 py-16 sm:py-24">
    <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
      {/* heading */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-amber-400" />
          Industries we serve
          <span className="h-0.5 w-8 rounded-full bg-amber-400" />
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
          Trusted across every kind of workplace
        </h2>
        <p className="mt-4 text-slate-500">
          Tailored facility services for the sectors we work with.
        </p>
      </div>

      {/* cards */}
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {industries.map(({ id, title, text, icon: Icon, image }) => (
          <Link
            key={title}
            href={`/industries/${title}/${id}`}
            className="group overflow-hidden rounded-3xl border border-slate-200 bg-white outline-none transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-blue-900/10 focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {/* image (gradient shows if the photo is missing) */}
            <div className="relative aspect-4/3 overflow-hidden bg-linear-to-br from-sky-600 to-blue-800">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url(${image})` }}
              />
              <div className="absolute inset-0 bg-linear-to-t from-slate-950/40 to-transparent" />
            </div>

            {/* body */}
            <div className="relative px-6 pb-6 pt-9">
              <span className="absolute -top-7 left-6 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-white bg-[#0a1f5c] text-amber-400 shadow-lg transition-transform duration-300 group-hover:-rotate-6">
                <Icon className="h-6 w-6" />
              </span>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{text}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0a1f5c] transition group-hover:bg-amber-400 group-hover:rotate-45 motion-reduce:transition-none">
                  <BsArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default Industries;
