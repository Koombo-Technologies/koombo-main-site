'use client';

import CookieSettingsButton from './cookies/CookieSettingsButton';

const WHATSAPP_URL = 'https://wa.me/233000000000';

const SOCIALS = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/your-koombo-page',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/your-koombo-handle',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'WhatsApp',
    href: WHATSAPP_URL,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35ZM12.05 21.5h-.01a9.43 9.43 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.44 9.44 0 0 1-1.45-5.03c0-5.21 4.24-9.45 9.45-9.45 2.52 0 4.9.98 6.68 2.77a9.4 9.4 0 0 1 2.76 6.68c0 5.21-4.24 9.45-9.45 9.45ZM20.52 3.45A11.4 11.4 0 0 0 12.05 0C5.73 0 .59 5.14.59 11.46c0 2.02.53 4 1.53 5.74L.5 23l5.97-1.57a11.45 11.45 0 0 0 5.47 1.4h.01c6.32 0 11.46-5.14 11.46-11.46 0-3.06-1.19-5.94-3.35-8.1Z" />
      </svg>
    ),
  },
];

const LINK_GROUPS = [
  {
    title: 'Explore',
    links: [
      { label: 'Home', href: '/' },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Business',
    links: [
      { label: 'Sell with Koombo', href: '/seller' },
      { label: 'List your business', href: '/seller/setup' },
      { label: 'Watch demo', href: '/watch-demo' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Cookie Policy', href: '/cookie-policy' },
      { label: 'Terms & Conditions', href: '/terms' },
    ],
    cookies: true,
  },
];

function Arrow({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowUp({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const FOCUS = 'outline-none focus-visible:ring-4 focus-visible:ring-white/40';

export default function KoomboFooter() {
  return (
    <footer
      className="relative w-full overflow-hidden bg-[#15131a] text-white"
      style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
    >
      <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-12 sm:px-8 sm:pt-14 lg:px-12">

        {/* CALL TO ACTION */}
        <section
          aria-labelledby="footer-cta-title"
          className="relative hidden overflow-hidden rounded-[28px] border-[3px] border-white bg-[#5B21B6] p-5 shadow-[5px_5px_0_#fff] sm:p-7 md:block lg:px-10 lg:py-8"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 400 400"
            className="pointer-events-none absolute -bottom-32 -left-28 h-80 w-80 text-white/10 sm:h-[26rem] sm:w-[26rem]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="200" cy="200" r="60" />
            <circle cx="200" cy="200" r="110" />
            <circle cx="200" cy="200" r="160" />
            <circle cx="200" cy="200" r="198" />
          </svg>

          <div className="relative">
            <div className="max-w-xl">
              <h2
                id="footer-cta-title"
                className="text-balance text-[24px] font-extrabold leading-[1.15] tracking-[-0.025em] sm:text-[30px]"
              >
                See the real product in video before you buy.
              </h2>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
                Shop real product videos from sellers near you, or list your own in seconds with Shuri.
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <a
                  href="/lister"
                  className={`group inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border-[3px] border-[#111] bg-white px-5 text-sm font-extrabold text-[#111] shadow-[4px_4px_0_#111] transition-all duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#111] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none ${FOCUS}`}
                >
                  Start selling
                  <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* MAIN FOOTER */}
        <div className="mt-0 grid gap-12 md:mt-12 lg:grid-cols-12 lg:gap-10">

          {/* BRAND */}
          <div className="lg:col-span-4">
            <a
              href="/"
              className={`group inline-flex select-none items-center gap-1 rounded-lg ${FOCUS}`}
              aria-label="Koombo home"
            >
              <img
                src="/re.png"
                alt=""
                aria-hidden="true"
                className="h-14 w-auto shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 sm:h-16"
              />

              {/* EXTRA-BOLD KOOMBO WORDMARK */}
              <span
                aria-hidden="true"
                className={`koombo-logo-type whitespace-nowrap text-[clamp(52px,15vw,64px)] leading-none tracking-[-0.065em] text-white sm:text-[76px] lg:text-[60px] xl:text-[72px]`}
                style={{
                  WebkitTextStroke: '1.5px #FFFFFF',
                  paintOrder: 'stroke fill',
                }}
              >
                Koombo
              </span>
            </a>

            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/75">
              Discover authentic products, follow trusted sellers, and shop through videos the way your community
              does: local and personal.
            </p>

            <ul className="mt-6 flex items-center gap-3">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white/25 text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#5B21B6] active:scale-95 ${FOCUS}`}
                  >
                    {s.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* LINKS AND SUPPORT */}
          <div className="lg:col-span-8 lg:pl-8">
            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3"
            >
              {LINK_GROUPS.map((g, gi) => (
                <div
                  key={g.title}
                  className={gi === 2 ? 'col-span-2 sm:col-span-1' : ''}
                >
                  <h3 className="border-b-2 border-white/15 pb-3 text-base font-extrabold text-white">
                    {g.title}
                  </h3>

                  <ul className="mt-4 space-y-3">
                    {g.links.map((item) => (
                      <li key={item.label}>
                        <a
                          href={item.href}
                          className={`group inline-flex items-center rounded text-[15px] text-white/70 transition-colors duration-200 hover:text-white ${FOCUS}`}
                        >
                          <span className="relative">
                            {item.label}
                            <span className="absolute -bottom-0.5 left-0 h-[2px] w-0 bg-[#FF8A3D] transition-all duration-300 group-hover:w-full" />
                          </span>
                        </a>
                      </li>
                    ))}

                    {g.cookies && (
                      <li>
                        <CookieSettingsButton className="text-left text-[15px]" />
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </nav>

            {/* SUPPORT STRIP */}
            <div className="mt-12 flex flex-col gap-4 rounded-2xl border-2 border-white/15 bg-white/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-base font-extrabold">
                  Need a hand getting started?
                </p>
                <p className="mt-1 text-sm text-white/70">
                  Message us on WhatsApp and we will help you set up.
                </p>
              </div>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#FF8A3D] px-5 text-sm font-extrabold text-[#111] transition-colors duration-200 hover:bg-[#FFA86B] ${FOCUS}`}
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="mt-14 flex flex-col-reverse items-start justify-between gap-5 border-t-2 border-white/15 pt-6 sm:flex-row sm:items-center">
          <p className="text-sm text-white/70">
            © 2026 Koombo, Inc. All rights reserved.
          </p>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={`group inline-flex h-10 items-center gap-2 rounded-xl border-2 border-white/25 px-4 text-sm font-bold text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#111] ${FOCUS}`}
          >
            Back to top
            <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      <style jsx global>{`
        @media (prefers-reduced-motion: reduce) {
          footer *,
          footer *::before,
          footer *::after {
            transition-duration: 0.01ms !important;
            animation: none !important;
          }
        }
      `}</style>
    </footer>
  );
}