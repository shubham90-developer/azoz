"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import { useGetHomeFaqQuery, type Localized } from "@/store/homeFaqApi";
import { useLang } from "@/store/useLang";

/* ---------- Config ---------- */

const BOT_IMG = "/img/2.png";
const QUOTE_HREF = "/contact";
const COPY = {
  en: {
    name: "Chat Support",
    hint: "Hi! Need help? Chat with us",
    chat: "Chat with us",
    welcome: "Hello! How can we help you? Please choose a question below.",
    typing: "Typing...",
    quote: "Get a free quote",
    loading: "Loading FAQs...",
    error: "Unable to load FAQs.",
    retry: "Retry",
    empty: "No FAQs available.",
    open: "Open chat",
    close: "Close chat",
  },
  ar: {
    name: "دعم المحادثة",
    hint: "مرحباً! هل تحتاج إلى مساعدة؟ تحدث معنا",
    chat: "تحدث معنا",
    welcome: "مرحباً! كيف يمكننا مساعدتك؟ اختر سؤالاً أدناه.",
    typing: "جارٍ الكتابة...",
    quote: "احصل على عرض سعر مجاني",
    loading: "جارٍ تحميل الأسئلة الشائعة...",
    error: "تعذر تحميل الأسئلة الشائعة.",
    retry: "إعادة المحاولة",
    empty: "لا توجد أسئلة شائعة متاحة.",
    open: "فتح المحادثة",
    close: "إغلاق المحادثة",
  },
};

export type Faq = { id: string; question: Localized; answer: Localized };

/* ---------- Radar rings ---------- */

const Radar = ({ color }: { color: string }) => (
  <>
    {[0, 1].map((i) => (
      <span
        key={i}
        aria-hidden
        className="fab-radar pointer-events-none absolute inset-0 rounded-full"
        style={{ backgroundColor: color, animationDelay: `${i}s` }}
      />
    ))}
  </>
);

/* ---------- ChatBot ---------- */

type Message = { id: number; from: "bot" | "user"; text: Localized };

const ChatBot = () => {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const [typing, setTyping] = useState(false);
  const lang = useLang();
  const t = COPY[lang];
  const { data, isLoading, isFetching, isError, refetch } = useGetHomeFaqQuery(
    undefined,
    {
      skip: !open,
      refetchOnMountOrArgChange: true,
    },
  );
  const faqs: Faq[] = (data?.categories ?? []).flatMap((category) =>
    category.questions.map((faq) => ({
      id: `${category._id}-${faq._id}`,
      question: faq.question,
      answer: faq.answer,
    })),
  );
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, from: "bot", text: { en: COPY.en.welcome, ar: COPY.ar.welcome } },
  ]);
  const tr = (value: Localized) => value[lang] || value.en || value.ar || "";

  const nextId = useRef(1);
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Hint bubble: load ke baad ek baar dikhega
  useEffect(() => {
    const show = setTimeout(() => setHint(true), 1500);
    const hide = setTimeout(() => setHint(false), 8500);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  // Unmount par pending reply clear
  useEffect(() => {
    return () => {
      if (replyTimer.current) clearTimeout(replyTimer.current);
    };
  }, []);

  // Naya message aane par neeche scroll
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  // Escape key se close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = (faq: Faq) => {
    if (typing) return;
    const userMsg: Message = {
      id: nextId.current++,
      from: "user",
      text: faq.question,
    };
    setMessages((prev) => [...prev, userMsg]);
    setTyping(true);

    replyTimer.current = setTimeout(() => {
      const botMsg: Message = {
        id: nextId.current++,
        from: "bot",
        text: faq.answer,
      };
      setMessages((prev) => [...prev, botMsg]);
      setTyping(false);
    }, 700);
  };

  return (
    // z-20: chatbox baaki floating buttons ke upar rahega
    <div className="relative z-20">
      {/* ---------- Radar image button ---------- */}
      <button
        type="button"
        aria-label={t.open}
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
          setHint(false);
        }}
        className={`group relative grid cursor-pointer place-items-center rounded-full outline-none transition-all duration-300 ${
          open
            ? "invisible scale-50 opacity-0"
            : "visible scale-100 opacity-100"
        }`}
      >
        <span
          className={`pointer-events-none absolute right-full mr-4 whitespace-nowrap rounded-lg bg-[#101b2d] px-4 py-2 text-xs font-semibold text-white shadow-xl transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${
            hint ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"
          }`}
        >
          {hint ? t.hint : t.chat}
        </span>

        <Radar color="rgba(214,194,153,0.8)" />

        <span className="relative block h-16 w-16 overflow-hidden rounded-full border-2 border-[#d6c299] bg-white shadow-[0_8px_30px_rgba(180,150,90,0.55)] transition-transform duration-300 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-[#1a2d5e] group-focus-visible:ring-offset-2 sm:h-20 sm:w-20">
          <Image
            src={BOT_IMG}
            alt=""
            fill
            sizes="(min-width: 640px) 80px, 64px"
            className="object-contain p-1"
          />
        </span>
      </button>

      {/* ---------- Chatbox (button ki jagah par hi khulta hai) ---------- */}
      {open && (
        <div
          role="dialog"
          aria-label={t.name}
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="absolute bottom-0 right-0 flex h-120 max-h-[calc(100dvh-3rem)] w-[calc(100vw-2.5rem)] max-w-90 flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center gap-3 bg-[#101b2d] px-4 py-3 text-white">
            <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white">
              <Image
                src={BOT_IMG}
                alt=""
                fill
                sizes="44px"
                className="object-contain p-0.5"
              />
            </span>
            <p className="flex-1 text-sm font-semibold">{t.name}</p>
            <button
              type="button"
              autoFocus
              aria-label={t.close}
              onClick={() => setOpen(false)}
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full hover:bg-white/10"
            >
              <FiX className="text-xl" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            aria-live="polite"
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-[#f7f5f0] p-4"
          >
            {messages.map((m) => (
              <p
                key={m.id}
                className={`max-w-[85%] rounded-2xl px-4 py-2 whitespace-pre-line text-sm leading-relaxed ${
                  m.from === "user"
                    ? "self-end rounded-br-sm bg-[#334a6b] text-white"
                    : "self-start rounded-bl-sm bg-white text-[#101b2d] shadow-sm"
                }`}
              >
                {tr(m.text)}
              </p>
            ))}
            {typing && (
              <p className="self-start rounded-2xl bg-white px-4 py-2 text-sm text-gray-500 shadow-sm">
                {t.typing}
              </p>
            )}
          </div>

          {/* Questions */}
          <div className="border-t border-black/5 p-3">
            {isLoading && <p className="text-sm text-slate-500">{t.loading}</p>}
            {isError && (
              <div className="flex items-center gap-2 text-sm text-red-600">
                <span>{t.error}</span>
                <button
                  type="button"
                  disabled={isFetching}
                  onClick={() => void refetch()}
                  className="underline"
                >
                  {t.retry}
                </button>
              </div>
            )}
            {!isLoading && !isError && !faqs.length && (
              <p className="text-sm text-slate-500">{t.empty}</p>
            )}
            <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto">
              {faqs.map((faq) => (
                <button
                  key={faq.id}
                  type="button"
                  disabled={typing}
                  onClick={() => ask(faq)}
                  className="cursor-pointer rounded-full border border-[#d6c299] px-3 py-1.5 text-start text-xs font-medium text-[#101b2d] transition-colors hover:bg-[#d6c299]/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {tr(faq.question)}
                </button>
              ))}
            </div>
            <Link
              href={QUOTE_HREF}
              onClick={() => setOpen(false)}
              className="mt-3 block rounded-lg bg-slate-900 py-2 text-center text-sm font-semibold text-white hover:brightness-95"
            >
              {t.quote}
            </Link>
          </div>
        </div>
      )}

      {/* Sirf radar animation */}
      <style jsx global>{`
        .fab-radar {
          animation: fabRadar 2s ease-out infinite both;
        }

        @keyframes fabRadar {
          0% {
            transform: scale(1);
            opacity: 0.7;
          }
          100% {
            transform: scale(1.6);
            opacity: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .fab-radar {
            animation: none;
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default ChatBot;
