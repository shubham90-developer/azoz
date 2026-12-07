import Image from "next/image";
import { LuCircleCheck, LuSparkles } from "react-icons/lu";

const city = "Ajman";

const photos = [
  {
    src: "/img/services/s1.webp", // change to your image
    alt: `Meeting room with acoustic operable wall in ${city}`,
  },
  {
    src: "/img/services/s2.webp", // change to your image
    alt: `Glass operable partition in a conference room in ${city}`,
  },
];

const applications = [
  "Hotels",
  "Exhibition Centers",
  "Conference Centers",
  "Restaurants",
  "Corporate Offices",
  "Auditoriums",
  "Educational Institutions",
  "Government Facilities",
  "Banquet Halls",
  "Community Centers",
  "Wedding Venues",
];

const types = [
  {
    name: "Type 100",
    text: "is designed for commercial applications requiring reliable room division, smooth panel movement, and excellent acoustic performance.",
    features: [
      "Up to 35dB Acoustic Performance",
      "High-Density Acoustic Core",
      "Smooth Sliding Track System",
      "Fire-Resistant Materials",
      "Custom Finishes Available",
      "Durable Aluminum Frame Construction",
      "Suitable for Large Open Spaces",
    ],
  },
  {
    name: "Type 200",
    text: "is ideal for projects requiring enhanced structural strength and superior acoustic separation.",
    features: [
      "Up to 45dB Acoustic Performance",
      "Heavy-Duty Panel Construction",
      "High-Density Acoustic Core",
      "Precision Engineering",
      "Premium Architectural Finishes",
      "Long-Term Durability",
      "Commercial and Hospitality Applications",
    ],
  },
];

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
    {children}
  </h2>
);

const OperableWallPage = () => (
  <section className="relative overflow-hidden bg-slate-50 py-12 sm:py-16">
    {/* soft glow, top right */}
    <div
      aria-hidden
      className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl"
    />

    <div className="relative mx-auto  max-w-screen-3xl space-y-14 sm:px-6  px-5 lg:gap-12 lg:px-10 2xl:px-25">
      {/* ───────── Overview ───────── */}
      <div>
        <Heading>Overview</Heading>
        <div className="mt-5 space-y-3 text-sm leading-7 text-slate-600 sm:text-base">
          <p>
            ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE delivers
            premium operable wall systems in {city}, helping businesses create
            flexible and multifunctional spaces without permanent construction.
          </p>
          <p>
            We proudly serve clients throughout {city}, including Al Nuaimiya,
            Al Rashidiya, Al Jurf, Al Mowaihat, Al Rawda, and surrounding areas.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-6">
          {photos.map((p) => (
            <div
              key={p.src}
              className="group relative aspect-4/5 overflow-hidden rounded-2xl bg-linear-to-br from-sky-600 to-blue-900 shadow-xl shadow-slate-900/10 sm:aspect-4/3 sm:rounded-3xl"
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                sizes="(min-width: 640px) 50vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-950/30 to-transparent" />
            </div>
          ))}
        </div>
      </div>

      {/* ───────── What is an operable wall ───────── */}
      <div>
        <Heading>What Is An Operable Wall?</Heading>
        <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
          An operable wall is a movable partition system designed to divide
          large spaces into smaller spaces whenever required. Unlike fixed
          walls, operable walls can be opened, stacked, and repositioned to
          adapt to changing space requirements. Our operable wall systems are
          widely used in:
        </p>

        <ul className="mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3">
          {applications.map((a) => (
            <li
              key={a}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <LuSparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              {a}
            </li>
          ))}
        </ul>
      </div>

      {/* ───────── Systems ───────── */}
      <div className="grid gap-6 lg:grid-cols-2">
        {types.map((t) => (
          <div
            key={t.name}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10 sm:p-8"
          >
            <Heading>Our Operable Wall Systems</Heading>
            <p className="mt-5 text-sm leading-7 text-slate-600">
              <span className="font-bold text-[#0a1f5c]">
                The {t.name} Operable Wall System
              </span>{" "}
              {t.text}
            </p>

            <p className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-900">
              Features
            </p>
            <ul className="mt-3 divide-y divide-dashed divide-slate-200">
              {t.features.map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-3 py-2.5 text-sm text-slate-700"
                >
                  <LuCircleCheck
                    className="h-4 w-4 shrink-0 text-blue-600"
                    aria-hidden="true"
                  />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default OperableWallPage;
