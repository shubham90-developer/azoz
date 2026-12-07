import Image from "next/image";

type Logo = { name: string; src: string };

const LOGOS: Logo[] = Array.from({ length: 10 }, (_, i) => ({
  name: `Client ${i + 1}`,
  src: `/img/clients/${i + 1}.webp`,
}));

const OurClients = () => (
  <section
    aria-label="Our clients"
    className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20"
  >
    <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
      {/* Header */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16 mb-10">
        <div className="max-w-xl">
          <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-red-400" />
            Our Clients
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
            Our Global Clients
          </h2>
        </div>

        <div className="lg:w-[34%] lg:border-l lg:border-slate-300 lg:pl-10">
          <p className="text-sm leading-relaxed text-slate-600">
            Our global clients represent trust, quality, and long-term
            partnerships built through innovative design, reliable service, and
            successful project delivery across multiple regions worldwide.
          </p>
        </div>
      </div>

      {/* Logo grid: every brand visible, no scrolling */}
      <ul className="grid grid-cols-2 gap-3 pb-10 pt-2 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
        {LOGOS.map((logo) => (
          <li
            key={logo.src}
            className="flex h-24 items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-[#0b3fc7]/30 hover:shadow-lg hover:shadow-blue-900/10 sm:h-28"
          >
            <Image
              src={logo.src}
              alt={logo.name}
              width={200}
              height={80}
              className="h-full w-auto max-w-full object-contain"
            />
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default OurClients;
