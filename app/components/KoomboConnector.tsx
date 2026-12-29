'use client';

import { useEffect, useState } from 'react';

const WAYS = [
  {
    tab: 'Share products',
    text: 'Share any product link. You earn commission on every sale made through it.',
    steps: ['Pick a product', 'Share your link', 'A buyer orders', 'You earn commission'],
  },
  {
    tab: 'Bring sellers',
    text: 'Invite a seller to Koombo. You earn commission on every sale they make.',
    steps: ['Invite a seller', 'They join with your link', 'They make sales', 'You earn on each sale'],
  },
];

const PLATFORMS = ['WhatsApp', 'Telegram', 'Instagram', 'TikTok'] as const;

type Props = {
  reduce: boolean;
  shareUrl?: string; // the signed-in connector's own link
  joinHref?: string;
};

export default function HeroStage({
  reduce,
  shareUrl = 'https://koombo.app/c/your-name',
  joinHref = '/connector',
}: Props) {
  const [way, setWay] = useState(0);
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState('');
  const current = WAYS[way];

  useEffect(() => {
    if (reduce) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % 4), 2200);
    return () => clearTimeout(id);
  }, [step, reduce]);

  async function share(platform: (typeof PLATFORMS)[number]) {
    const message = way === 0 ? 'Shop this on Koombo' : 'Sell your products on Koombo';
    const url = encodeURIComponent(shareUrl);
    const text = encodeURIComponent(message);

    if (platform === 'WhatsApp') {
      window.open(`https://wa.me/?text=${text}%20${url}`, '_blank', 'noopener,noreferrer');
      return;
    }
    if (platform === 'Telegram') {
      window.open(`https://t.me/share/url?url=${url}&text=${text}`, '_blank', 'noopener,noreferrer');
      return;
    }
    // Instagram and TikTok have no web share link, so copy it for pasting
    try {
      await navigator.clipboard.writeText(shareUrl);
      setNotice(`Link copied. Paste it in your ${platform} bio, story or message.`);
    } catch {
      setNotice(`Copy this link into ${platform}: ${shareUrl}`);
    }
  }

  return (
    <section className="w-full px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="kc-rise mx-auto grid max-w-6xl gap-8 rounded-[28px] bg-[#0B4F63] p-5 text-white sm:p-8 lg:grid-cols-2 lg:items-center lg:gap-12 lg:p-12">
        <div className="min-w-0">
          <h2 className="text-balance text-3xl font-extrabold leading-tight sm:text-4xl">
            Become a Koombo Connector
          </h2>
          <p className="mt-3 text-base text-cyan-50">
            Share products or bring sellers, and earn commission when sales happen.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {WAYS.map((w, i) => (
              <button
                key={w.tab}
                type="button"
                aria-pressed={i === way}
                onClick={() => {
                  setWay(i);
                  setStep(0);
                  setNotice('');
                }}
                className={`h-11 rounded-full px-5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                  i === way ? 'bg-white text-[#0B4F63]' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {w.tab}
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm leading-6 text-white/85">{current.text}</p>

          <a
            href={joinHref}
            className="mt-6 inline-block rounded-full bg-[#67E8F9] px-6 py-3 text-sm font-extrabold text-[#083344] hover:bg-[#A5F3FC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            Become a Connector
          </a>
        </div>

        <div className="min-w-0 rounded-2xl bg-white p-4 text-[#172033] sm:p-6">
          <ol className="space-y-2">
            {current.steps.map((label, i) => (
              <li
                key={label}
                className={`flex items-center gap-3 rounded-xl p-3 transition-colors ${
                  !reduce && i === step ? 'bg-[#CFFAFE]' : 'bg-[#F2FAFC]'
                }`}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#0E7490] text-sm font-bold text-white">
                  {i + 1}
                </span>
                <span className="text-sm font-bold sm:text-base">{label}</span>
              </li>
            ))}
          </ol>

          <p className="mt-5 text-sm font-bold">Share your link</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => share(p)}
                className="h-11 rounded-full border border-[#0E7490] text-sm font-bold text-[#0E7490] hover:bg-[#0E7490] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0E7490]"
              >
                {p}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mt-3 break-words text-sm text-[#475569]">
            {notice}
          </p>
        </div>
      </div>
    </section>
  );
}