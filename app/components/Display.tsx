'use client';

import { useEffect, useRef, useState } from "react";
import { Check, Handshake, Send, ShoppingBag, Sparkles, Store } from "lucide-react";

/* Edit the wording to match exactly what Shuri can do today. */
const SHURI_ROLES = [
  {
    id: "buyers",
    label: "Buyers",
    icon: ShoppingBag,
    title: "Find it. Trust it. Buy it.",
    points: [
      "Find the right product faster by simply asking",
      "Get quick answers about sellers, orders and delivery",
      "Spot fake or suspicious listings before you pay",
    ],
    question: "I need size 43 sneakers under GH₵ 900.",
    answer: "Here are 3 verified sellers with size 43 in stock. Want me to sort them by price or by delivery time?",
  },
  {
    id: "sellers",
    label: "Sellers",
    icon: Store,
    title: "List faster. Sell more.",
    points: [
      "Turn a photo and a few details into a ready listing",
      "Get help writing clear titles and descriptions",
      "Answer common buyer questions so you never miss a sale",
    ],
    question: "Help me list my Air runner sneakers.",
    answer: "Sure! Send me a photo, the size and your price, and I will draft the listing for you to review.",
  },
  {
    id: "connectors",
    label: "Connectors",
    icon: Handshake,
    title: "Connect. Share. Earn.",
    points: [
      "Find products and vendors worth promoting",
      "Get help with your referral links and your sales",
      "Understand exactly how your commission works",
    ],
    question: "Which products should I share this week?",
    answer: "Sneakers and beauty are popular right now. I can pick a few and get your referral links ready.",
  },
];

/* Fades + slides an element in the first time it scrolls into view */
function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShown(false);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ${shown ? "translate-y-0 scale-100 opacity-100" : "translate-y-10 scale-95 opacity-0"} ${className}`}
    >
      {children}
    </div>
  );
}

/* Opens the native Shuri chat widget */
function openShuriChat() {
  window.dispatchEvent(new CustomEvent("koombo-shuri-open"));
}

export default function ShuriSection() {
  const [index, setIndex] = useState(0);
  const role = SHURI_ROLES[index];

  return (
    <>
      <style>{`
        @keyframes shuriUp { from { opacity: 0; transform: translateY(16px) scale(.96); } to { opacity: 1; transform: none; } }
        @keyframes shuriFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes shuriBlob { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(30px,-24px) scale(1.15); } }
        @keyframes shuriTwinkle { 0%,100% { transform: rotate(0) scale(1); } 50% { transform: rotate(90deg) scale(1.25); } }
        @keyframes shuriDot { 0%,80%,100% { opacity: .3; transform: none; } 40% { opacity: 1; transform: translateY(-4px); } }
        @keyframes shuriGone { to { opacity: 0; visibility: hidden; } }
        @keyframes shuriRing { from { transform: scale(1); opacity: .6; } to { transform: scale(1.8); opacity: 0; } }
        @keyframes shuriShine { 0%,60% { transform: translateX(-150%) skewX(-20deg); } 100% { transform: translateX(450%) skewX(-20deg); } }
        .shuri-up { animation: shuriUp .6s cubic-bezier(.16,1,.3,1) both; }
        .shuri-float { animation: shuriFloat 6s ease-in-out infinite; }
        .shuri-blob { animation: shuriBlob 11s ease-in-out infinite; }
        .shuri-twinkle { animation: shuriTwinkle 2.8s ease-in-out infinite; }
        .shuri-dot { animation: shuriDot 1s ease-in-out infinite; }
        .shuri-typing { animation: shuriGone .2s 1.5s forwards; }
        .shuri-ring { animation: shuriRing 2s ease-out infinite; }
        .shuri-shine { animation: shuriShine 3.5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .shuri-up, .shuri-float, .shuri-blob, .shuri-twinkle { animation: none; }
          .shuri-typing, .shuri-ring, .shuri-shine { display: none; }
        }
      `}</style>

      <section className="px-3 pb-12 sm:px-8 md:pb-28" aria-labelledby="shuri-heading">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-4xl bg-[#3A1D6E] text-white sm:rounded-[2.5rem]">
          <span aria-hidden className="shuri-blob absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#7C3AED]/50 blur-3xl" />
          <span aria-hidden className="shuri-blob absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#A78BFA]/30 blur-3xl [animation-delay:-5s]" />

          <div className="relative grid gap-8 px-5 py-8 sm:px-10 sm:py-12 lg:grid-cols-[1.05fr_.95fr] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-0 lg:px-16 lg:py-20">
            <div className="min-w-0 lg:col-start-1 lg:row-start-1">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-bold">
                <Sparkles size={14} aria-hidden className="shuri-twinkle" />
                Meet Shuri
              </span>

              <h2 id="shuri-heading" className="mt-4 text-[2rem] font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
                Shuri, our custom AI assistant
              </h2>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-white/75 sm:mt-4 sm:text-lg sm:leading-8">
                Built into Koombo to make the work easier for everyone, from first search to final sale.
              </p>

              <div
                role="tablist"
                aria-label="How Shuri helps"
                className="relative mt-6 grid w-full grid-cols-3 gap-1 rounded-[1.25rem] bg-white/10 p-1 sm:mt-8 sm:inline-grid sm:w-auto sm:rounded-full sm:p-1.5"
              >
                <span
                  aria-hidden
                  className="absolute bottom-1 left-1 top-1 w-[calc((100%-1rem)/3)] rounded-2xl bg-white transition-transform duration-500 ease-[cubic-bezier(.34,1.4,.64,1)] motion-reduce:transition-none sm:bottom-1.5 sm:left-1.5 sm:top-1.5 sm:w-[calc((100%-1.25rem)/3)] sm:rounded-full"
                  style={{ transform: `translateX(calc(${index * 100}% + ${index * 0.25}rem))` }}
                />
                {SHURI_ROLES.map(({ id, label, icon: Icon }, i) => (
                  <button
                    key={id}
                    id={`shuri-tab-${id}`}
                    role="tab"
                    type="button"
                    aria-selected={i === index}
                    aria-controls="shuri-panel"
                    onClick={() => setIndex(i)}
                    className={`relative flex h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[13px] font-bold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-12 sm:flex-row sm:gap-2 sm:rounded-full sm:px-6 sm:text-sm ${
                      i === index ? "text-[#3A1D6E]" : "text-white/80"
                    }`}
                  >
                    <Icon size={18} aria-hidden className="shrink-0" />
                    <span className="max-w-full truncate leading-none">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <Reveal className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
              <div className="shuri-float w-full sm:mx-auto sm:max-w-md lg:ml-auto lg:mr-0">
                <div className="overflow-hidden rounded-3xl bg-white text-[#20201F] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.45)]">
                  <div className="flex items-center gap-3 border-b border-[#3A1D6E]/15 px-4 py-3.5 sm:px-5 sm:py-4">
                    <span className="relative grid h-10 w-10 shrink-0 place-items-center">
                      <span aria-hidden className="shuri-ring absolute inset-0 rounded-full bg-[#8B5CF6]" />
                      <span className="relative grid h-10 w-10 place-items-center rounded-full bg-[#3A1D6E] text-white">
                        <Sparkles size={18} aria-hidden className="shuri-twinkle" />
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] font-extrabold leading-tight">Shuri</p>
                      <p className="truncate text-xs opacity-65">Koombo assistant</p>
                    </div>
                    <span className="ml-auto shrink-0 rounded-full border border-[#3A1D6E]/30 px-2.5 py-1 text-[11px] font-bold">
                      Example
                    </span>
                  </div>

                  <div key={role.id} className="flex min-h-60 flex-col justify-end gap-3 px-4 py-5 text-[15px] leading-6 sm:min-h-67.5 sm:px-5">
                    <p className="shuri-up max-w-[88%] self-end rounded-2xl rounded-br-md bg-[#3A1D6E] px-4 py-3 text-white">
                      {role.question}
                    </p>
                    <div className="grid justify-items-start">
                      <span aria-hidden className="shuri-typing col-start-1 row-start-1 flex gap-1 self-end rounded-2xl bg-[#EFEAF8] px-4 py-4">
                        {[0, 1, 2].map((d) => (
                          <span key={d} className="shuri-dot h-2 w-2 rounded-full bg-[#3A1D6E]" style={{ animationDelay: `${d * 0.15}s` }} />
                        ))}
                      </span>
                      <p className="shuri-up col-start-1 row-start-1 max-w-[92%] rounded-2xl rounded-bl-md bg-[#EFEAF8] px-4 py-3 [animation-delay:1.5s]">
                        {role.answer}
                      </p>
                    </div>
                  </div>

                  <div aria-hidden className="border-t border-[#3A1D6E]/15 p-3 sm:p-4">
                    <div className="flex h-12 items-center gap-3 rounded-full bg-[#F4F1FA] pl-4 pr-1.5">
                      <span className="min-w-0 flex-1 truncate text-sm opacity-60">Ask Shuri anything…</span>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#3A1D6E] text-white">
                        <Send size={15} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:mt-10">
              <div key={role.id} id="shuri-panel" role="tabpanel" aria-labelledby={`shuri-tab-${role.id}`}>
                <h3 className="shuri-up text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{role.title}</h3>
                <ul className="mt-4 space-y-2.5 sm:mt-5">
                  {role.points.map((point, i) => (
                    <li
                      key={point}
                      className="shuri-up flex items-start gap-3 rounded-2xl bg-white/10 p-3 text-[15px] font-semibold leading-6"
                      style={{ animationDelay: `${0.15 + i * 0.15}s` }}
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[#3A1D6E]">
                        <Check size={14} strokeWidth={3} aria-hidden />
                      </span>
                      <span className="min-w-0">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center sm:gap-5">
                <button
                  type="button"
                  onClick={openShuriChat}
                  className="group relative inline-flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-7 text-base font-bold text-[#3A1D6E] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
                >
                  <span aria-hidden className="shuri-shine absolute inset-y-0 left-0 w-1/4 bg-[#8B5CF6]/25" />
                  Send us a message
                  <Send size={18} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                </button>
                <p className="text-center text-sm leading-6 text-white/75 sm:text-left">
                  Questions or ideas? We would love to hear from you.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}