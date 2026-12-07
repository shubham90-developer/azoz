import React from "react";

const sections = [
  {
    id: "collect",
    title: "Information we collect",
    text: "Account details (name, email), usage data (pages visited, device, browser) and anything you send to support.",
  },
  {
    id: "use",
    title: "How we use it",
    text: "To run and improve the service, send account and security notices, prevent fraud and meet legal obligations.",
  },
  {
    id: "sharing",
    title: "Who we share it with",
    text: "Only trusted providers (hosting, analytics, payments) who must protect it, or when the law requires. We never sell it.",
  },
  {
    id: "cookies",
    title: "Cookies",
    text: "We use cookies to keep you signed in and understand usage. You can block or delete them in your browser settings.",
  },
  {
    id: "retention",
    title: "How long we keep it",
    text: "While your account is active. After deletion, data is removed within 30 days unless the law requires otherwise.",
  },
  {
    id: "rights",
    title: "Your rights",
    text: "You can access, correct, export or delete your data, and withdraw consent at any time.",
  },
];

const TermsConditions = () => (
  <div className="min-h-screen bg-white text-slate-600 antialiased">
    <main className="mx-auto max-w-5xl px-6">
      {/* Hero */}
      <section className="border-b border-slate-100 pb-12 pt-16 sm:pt-24">
        <p className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <span className="h-0.5 w-8 rounded-full bg-red-500" />
          Last updated November 23, 2026
        </p>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-500">
          What we collect, why we collect it, and the choices you have, in plain
          language.
        </p>
      </section>

      <div className="grid gap-12 py-12 md:grid-cols-[210px_1fr]">
        {/* Side menu */}
        <nav className="hidden md:block">
          <div className="sticky top-8 flex flex-col gap-1 border-l border-slate-200">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="-ml-px border-l-2 border-transparent px-4 py-2 text-sm text-slate-500 transition hover:border-red-500 hover:text-[#0a1f5c]"
              >
                {s.title}
              </a>
            ))}
          </div>
        </nav>

        {/* Content */}
        <div className="space-y-5">
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="scroll-mt-8 rounded-2xl border border-slate-200 p-7 transition hover:border-slate-300 hover:shadow-lg hover:shadow-slate-100 sm:p-8"
            >
              <h2 className="text-xl font-semibold text-[#0a1f5c]">
                {s.title}
              </h2>
              <p className="mt-3 leading-relaxed">{s.text}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  </div>
);

export default TermsConditions;
