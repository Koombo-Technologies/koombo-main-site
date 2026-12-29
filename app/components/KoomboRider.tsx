'use client';

import { useEffect, useState } from "react";

const SCREENS = [
  {
    title: "Connector dashboard",
    heading: "Your commission",
    bars: [30, 45, 40, 65, 80, 100],
    cards: [
      ["New referral", "A seller joined through your link."],
      ["Commission earned", "Your buyer made a purchase."],
    ],
    action: "Invite a seller or buyer",
  },
  {
    title: "Seller dashboard",
    heading: "Today’s sales",
    bars: [35, 55, 45, 75, 60, 100],
    cards: [
      ["New order", "A buyer just ordered your item."],
      ["Listing is live", "AI helped you write the details."],
    ],
    action: "List with AI",
  },
];

function Phone() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive((i) => (i + 1) % SCREENS.length), 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      className="ks-phone w-full max-w-[330px] overflow-hidden rounded-[48px] border-[8px] border-[#12001F] bg-white py-4 text-[#24133F] shadow-2xl shadow-black/40"
      role="img"
      aria-label="Koombo connector and seller dashboards on a phone"
    >
      <div className="mx-auto h-5 w-24 rounded-full bg-[#12001F]" />

      <div className="mt-4 flex items-center gap-2 px-4">
        <img src="/logo.png" alt="" className="h-8 w-8 object-contain" />
        <span className="text-base font-black">Koombo</span>
      </div>

      <div className="ks-track mt-4 flex" style={{ transform: `translateX(-${active * 100}%)` }}>
        {SCREENS.map((screen) => (
          <div key={screen.title} className="w-full shrink-0 px-4">
            <div className="rounded-2xl bg-[#5B21B6] p-4 text-white">
              <p className="text-xs">{screen.title}</p>
              <p className="mt-1 text-xl font-black">{screen.heading}</p>
              <div className="mt-3 flex h-16 items-end gap-2">
                {screen.bars.map((h, i) => (
                  <span key={i} className="flex-1 rounded-t bg-[#D9A0FF]" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>

            {screen.cards.map(([name, text]) => (
              <div key={name} className="mt-3 rounded-2xl bg-[#F3EFFF] p-3">
                <p className="text-sm font-bold">{name}</p>
                <p className="text-xs">{text}</p>
              </div>
            ))}

            <div className="mt-4 rounded-full bg-[#FF3B00] py-3 text-center text-sm font-bold text-white">
              {screen.action}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-center gap-2">
        {SCREENS.map((screen, i) => (
          <span
            key={screen.title}
            className={`h-2 rounded-full transition-all ${i === active ? "w-6 bg-[#5B21B6]" : "w-2 bg-[#5B21B6]/25"}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function KoomboRiderSignup({
  onOpenWebApp,
  onRegisterClick,
}: {
  onBack?: () => void;
  onOpenWebApp?: () => void;
  onRegisterClick?: () => void;
}) {
  const go = (handler: (() => void) | undefined, url: string) => () => {
    if (handler) handler();
    else window.location.href = url;
  };

  const button =
    "inline-flex min-h-[60px] items-center justify-center gap-3 rounded-full px-8 text-lg font-bold " +
    "transition hover:-translate-y-0.5 active:scale-[.98] focus-visible:outline focus-visible:outline-2 " +
    "focus-visible:outline-offset-4 focus-visible:outline-[#D9A0FF]";

  return (
    <section id="rider" className="ks-root w-full bg-[#1E0038] px-4 py-2.5 antialiased sm:px-8">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;700;900&display=swap');
        .ks-root{font-family:'Schibsted Grotesk','Segoe UI',Arial,sans-serif}
        .ks-title{font-size:clamp(32px,3.9vw,49px);font-weight:900;line-height:1;letter-spacing:-0.04em;text-transform:uppercase}
        @keyframes ks-float{50%{transform:translateY(-12px)}}
        .ks-phone{animation:ks-float 5s ease-in-out infinite}
        .ks-track{transition:transform .7s cubic-bezier(.16,1,.3,1)}
        @media(prefers-reduced-motion:reduce){.ks-phone{animation:none}.ks-track{transition:none}}
      `}</style>

      <div className="mx-auto grid max-w-[1170px] items-center gap-10 rounded-[32px] bg-[#2D1048] px-6 py-12 sm:px-12 lg:py-16 lg:min-h-[448px] lg:grid-cols-[1.6fr_1fr]">
        <div>
          <h2 className="ks-title text-[#FFE2BD]">
            Ready to <span className="text-[#D9A0FF]">sell and earn</span>
            <br /> the social way?
          </h2>

          <div className="mt-9 max-w-[620px] space-y-3 text-lg leading-normal text-[#FFE2BD] sm:text-xl">
            <p>
              <strong className="text-[#D9A0FF]">Connector web app:</strong> bring sellers or buyers to Koombo and earn
              commission.
            </p>
            <p>
              <strong className="text-[#D9A0FF]">Seller web app:</strong> list easily with AI, manage it all from your
              dashboard and get real-time notifications.
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:gap-5">
            <button type="button" onClick={go(onOpenWebApp, "/connector")} className={`${button} bg-[#FF3B00] text-white`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
              </svg>
              Connector web app
            </button>

            <button type="button" onClick={go(onRegisterClick, "/seller")} className={`${button} bg-white text-[#D93200]`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 10v10h16V10M3 10l2-6h14l2 6H3zM10 20v-5h4v5" />
              </svg>
              Seller web app
            </button>
          </div>
        </div>

        <div className="flex justify-center">
          <Phone />
        </div>
      </div>
    </section>
  );
}