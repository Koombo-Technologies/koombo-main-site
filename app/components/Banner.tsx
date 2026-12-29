'use client';

import React, { useEffect, useState } from 'react';

const FONT = 'var(--font-jakarta), ui-sans-serif, system-ui, sans-serif';
const BTN =
  'inline-flex h-13 w-full items-center justify-center rounded-full px-7 py-3.5 text-[15px] font-bold transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6] sm:w-auto';

/** Loops 0..count-1. Shows the last step if the person prefers reduced motion. */
function useLoop(count: number, ms: number) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(count - 1);
      return;
    }
    const id = setInterval(() => setStep((s) => (s + 1) % count), ms);
    return () => clearInterval(id);
  }, [count, ms]);

  return step;
}

const show = (on: boolean) =>
  `transition-all duration-500 motion-reduce:transition-none ${on ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`;

function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="tabular-nums">
      {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
    </span>
  );
}

function VideoDemo() {
  const step = useLoop(4, 1800);

  return (
    <div className="mx-auto w-full max-w-[400px] rounded-[44px] bg-[#1B1035] p-2.5 shadow-[0_30px_60px_-20px_rgba(91,33,182,0.55)]">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[36px] bg-[#2A1A52]">
        <video
          src="https://assets.mixkit.co/videos/34278/34278-360.mp4"
          aria-label="A person looking at shoes on display in a store"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onPlay={(e) => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) e.currentTarget.pause();
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/45" />

        <div aria-hidden="true" className="absolute inset-x-5 top-2 h-1 overflow-hidden rounded-full bg-white/30">
          <span className="kb-bar block h-full origin-left bg-white" />
        </div>

        <div aria-hidden="true" className="absolute left-3 top-[72px] flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-xs font-bold text-white">
          <span className="flex h-3 items-end gap-0.5">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="kb-eq h-full w-0.5 origin-bottom bg-white" style={{ animationDelay: `${i * -0.23}s` }} />
            ))}
          </span>
          <Timer />
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute bottom-60 right-5">
          {['❤️', '💜', '❤️', '🔥', '❤️'].map((icon, i) => (
            <span key={i} className="kb-float absolute bottom-0 right-0 text-2xl opacity-0" style={{ animationDelay: `${i * 0.7}s` }}>
              {icon}
            </span>
          ))}
        </div>

        <div className="absolute inset-x-3 top-5 flex items-center gap-2 text-white">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-white bg-[#5B21B6] font-extrabold">A</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-extrabold">Ama’s Kicks</span>
            <span className="block text-xs opacity-80">Verified seller</span>
          </span>
          <span className="rounded-full bg-[#5B21B6] px-2.5 py-1 text-xs font-bold">Video</span>
          <span className="rounded-full bg-black/45 px-2.5 py-1 text-xs font-bold backdrop-blur">1.2k views</span>
        </div>

        <div aria-hidden="true" className="absolute bottom-40 right-3 flex flex-col gap-2 text-lg">
          {['❤️', '🔥', '👏'].map((icon) => (
            <span key={icon} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 backdrop-blur">
              {icon}
            </span>
          ))}
        </div>

        <div className="absolute inset-x-3 bottom-3 flex flex-col gap-2 text-sm font-semibold">
          <p className={`self-start rounded-2xl rounded-bl-sm bg-black/55 px-4 py-2 text-white backdrop-blur ${show(step >= 1)}`}>
            Is size 43 in stock?
          </p>
          <p className={`self-start rounded-2xl rounded-bl-sm bg-[#5B21B6] px-4 py-2 text-white ${show(step >= 2)}`}>
            Yes. Showing you the sole now.
          </p>
          <div className="mt-1 flex items-center gap-3 rounded-3xl bg-white p-2.5 text-[#1B1035]">
            <img src="/j.jpg" alt="" className="h-14 w-14 rounded-2xl object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs opacity-60">Nike Air Max 90</span>
              <span className="block text-base font-extrabold">GH₵ 850</span>
            </span>
            <span className={`rounded-2xl px-5 py-3 font-extrabold text-white ${step === 3 ? 'bg-[#15803D]' : 'bg-[#5B21B6]'}`}>
              {step === 3 ? 'Viewed' : 'View item'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ListingDemo() {
  const step = useLoop(4, 1600);
  const rows = [
    ['Title', 'Nike Air Max 90, size 43'],
    ['Category', 'Fashion & Style'],
    ['Suggested price', 'GH₵ 850'],
  ];

  return (
    <div className="rounded-[28px] bg-white p-5 text-[#1B1035] sm:p-6">
      <div className="flex items-center gap-4">
        <img src="/j.jpg" alt="" className="h-20 w-20 rounded-2xl object-cover" />
        <div>
          <p className="font-extrabold">Your product video</p>
          <p className="text-sm opacity-60">{step < 3 ? 'Shuri is writing' : 'Ready to publish'}</p>
        </div>
      </div>
      <dl className="mt-4 divide-y divide-[#1B1035]/10">
        {rows.map(([label, value], i) => (
          <div key={label} className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm">
            <dt className="opacity-60">{label}</dt>
            <dd className={`text-right font-bold ${show(step > i)}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm leading-6">
        Barely worn, original box included. Clean sole, no tears. Pickup or delivery available.
      </p>
    </div>
  );
}

/** Digits roll like a meter when the amount changes. */
function RollingAmount({ value }: { value: number }) {
  const chars = value.toFixed(2).split('');

  return (
    <>
      <span className="sr-only">GH₵ {value.toFixed(2)}</span>
      <span aria-hidden="true" className="inline-flex leading-none">
        <span className="whitespace-pre">GH₵ </span>
        {chars.map((c, i) =>
          c === '.' ? (
            <span key="dot">.</span>
          ) : (
            // keyed from the right so each column keeps its place
            <span key={chars.length - i} className="inline-block h-[1em] overflow-hidden">
              <span className="kbe-reel flex flex-col" style={{ transform: `translateY(-${c}em)`, transitionDelay: `${i * 60}ms` }}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span key={n} className="block h-[1em]">{n}</span>
                ))}
              </span>
            </span>
          ),
        )}
      </span>
    </>
  );
}

function EarningsDemo() {
  const step = useLoop(4, 2000);
  const sales = [
    ['Shea body butter', 18.5],
    ['Ankara tote bag', 30],
    ['Air runner sneakers', 45],
  ] as const;
  // 196.50 before these three sales, 290.00 after all of them
  const total = sales.slice(0, step).reduce((sum, [, amount]) => sum + amount, 196.5);

  // Tilt toward the mouse
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`;
  };

  return (
    <div className="kbe-float">
      <style>{`
        .kbe-float{animation:kbe-float 6s ease-in-out infinite}
        .kbe-card{transition:transform .25s ease-out,box-shadow .3s}
        .kbe-card:hover{box-shadow:0 30px 50px -25px rgba(27,16,53,.35)}
        .kbe-reel{transition:transform .9s cubic-bezier(.2,.9,.2,1)}
        .kbe-link{position:relative}
        .kbe-ping{position:absolute;inset:0;border-radius:9999px;border:2px solid #5B21B6;opacity:0;animation:kbe-ping 2s ease-out infinite}
        .kbe-row{position:relative;opacity:0;transform:translateY(-14px) scale(.94);transition:opacity .4s,transform .6s cubic-bezier(.34,1.56,.64,1)}
        .kbe-row-on{opacity:1;transform:none}
        .kbe-row-new::before{content:"";position:absolute;inset:4px -8px;border-radius:14px;background:#5B21B6;opacity:0;animation:kbe-flash 1.6s ease-out}
        .kbe-row-new .kbe-amount{animation:kbe-pop .7s ease .2s}
        @keyframes kbe-float{50%{transform:translateY(-8px)}}
        @keyframes kbe-ping{0%{opacity:.6;transform:scale(1)}70%,100%{opacity:0;transform:scale(1.06,1.35)}}
        @keyframes kbe-flash{15%{opacity:.14}100%{opacity:0}}
        @keyframes kbe-pop{50%{transform:scale(1.25)}}
        @media (prefers-reduced-motion: reduce){
          .kbe-float,.kbe-float *,.kbe-float *::before{animation:none!important;transition:none!important}
        }
      `}</style>

      <div
        onPointerMove={tilt}
        onPointerLeave={(e) => (e.currentTarget.style.transform = '')}
        className="kbe-card rounded-[28px] bg-white p-5 text-[#1B1035] sm:p-6"
      >
        <p className="text-sm opacity-60">Earned this week</p>
        <p className="mt-1 text-5xl font-extrabold tracking-tight tabular-nums">
          <RollingAmount value={total} />
        </p>
        <p className="kbe-link mt-4 break-all rounded-full bg-[#1B1035]/5 px-4 py-3 text-sm font-bold">
          koombo.app/c/your-name
          <span key={step} aria-hidden="true" className="kbe-ping" />
        </p>
        <ul className="mt-3 divide-y divide-[#1B1035]/10">
          {sales.map(([item, amount], i) => (
            <li
              key={item}
              className={`kbe-row flex justify-between gap-3 py-3 text-sm font-bold ${step > i ? 'kbe-row-on' : ''} ${step === i + 1 ? 'kbe-row-new' : ''}`}
            >
              {item}
              <span className="kbe-amount inline-block whitespace-nowrap text-[#5B21B6]">+ GH₵ {amount.toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Band({
  id,
  title,
  text,
  points,
  cta,
  href,
  tone,
  flip = false,
  children,
}: {
  id: string;
  title: string;
  text: string;
  points: string[];
  cta: string;
  href: string;
  tone: string;
  flip?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className={`scroll-mt-4 rounded-[36px] p-5 sm:p-10 lg:p-14 ${tone}`}>
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div className={flip ? 'lg:order-2' : ''}>
          <h3 className="kb-sub text-balance">{title}</h3>
          <p className="mt-4 max-w-md text-base leading-relaxed opacity-80 sm:text-lg">{text}</p>
          <ol className="mt-6 max-w-md space-y-2.5">
            {points.map((p, i) => (
              <li key={p} className="flex items-center gap-3 rounded-2xl bg-white/70 p-3 text-[15px] font-bold shadow-sm">
                <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#1B1035] text-sm text-white">
                  {i + 1}
                </span>
                {p}
              </li>
            ))}
          </ol>
          <a href={href} className={`${BTN} mt-7 bg-[#1B1035] text-white`}>
            {cta}
          </a>
        </div>
        <div className="mx-auto w-full max-w-[440px]">{children}</div>
      </div>
    </div>
  );
}

export default function KoomboStart() {
  return (
    <section id="koombo-start" className="w-full bg-white text-[#1B1035] antialiased" style={{ fontFamily: FONT }}>
      <style>{`
        #koombo-start a{font-family:inherit}
        @keyframes kb-cam{0%{transform:scale(1.04)}33%{transform:scale(1.16) translate(3%,-2%)}66%{transform:scale(1.1) translate(-3%,1%)}100%{transform:scale(1.04)}}
        @keyframes kb-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @keyframes kb-eq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
        @keyframes kb-float{0%{transform:translate(0,0) scale(.6);opacity:0}15%{opacity:1}60%{transform:translate(-18px,-110px) scale(1)}100%{transform:translate(6px,-200px) scale(.9);opacity:0}}
        .kb-cam{animation:kb-cam 12s ease-in-out infinite}
        .kb-bar{animation:kb-bar 7.2s linear infinite}
        .kb-eq{animation:kb-eq .9s ease-in-out infinite}
        .kb-float{animation:kb-float 3.5s ease-out infinite}
        @media (prefers-reduced-motion: reduce){#koombo-start .kb-cam,#koombo-start .kb-bar,#koombo-start .kb-eq,#koombo-start .kb-float{animation:none}}
        #koombo-start .kb-title{font-size:clamp(36px,6vw,72px)!important;line-height:1.04!important;letter-spacing:-0.035em!important;font-weight:600!important}
        #koombo-start .kb-sub{font-size:clamp(28px,3.6vw,44px)!important;line-height:1.1!important;letter-spacing:-0.025em!important;font-weight:600!important}
      `}</style>

      <div className="mx-auto max-w-7xl px-3 py-8 sm:px-8 sm:py-16">
        <div className="grid items-center gap-10 px-2 lg:grid-cols-[1.2fr_.8fr] lg:gap-16">
          <div>
            <p className="mb-6 inline-block rounded-full bg-[#E4DAFB] px-4 py-2 text-sm font-bold">Social Commerce</p>
            <h2 className="kb-title text-balance">The video shopping app for real products</h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed opacity-75 sm:text-lg">
              Buyers watch real product videos and talk to the seller before they pay. Sellers list in seconds with Shuri,
              an AI assistant that does the typing for them.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="/lister" className={`${BTN} bg-[#1B1035]/6`}>
                Start selling
              </a>
            </div>
            <ul className="mt-8 space-y-2 text-[15px] font-semibold">
              {[
                'See the real item, moving, in the seller’s hands',
                'Ask a question and get the answer on screen',
                'Buy from sellers you have watched, not guessed',
              ].map((point) => (
                <li key={point} className="flex items-center gap-3 rounded-2xl bg-[#F6F2FF] p-3">
                  <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#5B21B6] text-xs text-white">✓</span>
                  {point}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm font-semibold">
              Want to earn by sharing?{' '}
              <a href="#kb-connectors" className="underline underline-offset-4">
                See how connectors work
              </a>
            </p>
          </div>
          <VideoDemo />
        </div>

        <div className="mt-16 space-y-3 sm:mt-28 sm:space-y-5">
          <Band
            id="kb-sellers"
            title="Post a video, list in seconds."
            text="Show products in motion, let Shuri write the listing, and answer buyers directly."
            points={['Record a short video', 'Shuri writes the listing', 'Review and publish']}
            cta="Start selling"
            href="/lister"
            tone="bg-[#FFDDBA]"
          >
            <ListingDemo />
          </Band>

          <Band
            id="kb-connectors"
            title="Share products, earn with your link."
            text="Bring sellers to Koombo and advertise their products. Earn whenever your link leads to a sale."
            points={['No inventory', 'No upfront costs', 'Paid every week']}
            cta="Become a connector"
            href="/lister/connectors/signup"
            tone="bg-[#E6DAFF]"
            flip
          >
            <EarningsDemo />
          </Band>
        </div>
      </div>
    </section>
  );
}