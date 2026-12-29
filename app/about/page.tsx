'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import Footer from '../components/Footer';
import {
  ArrowLeft, ArrowRight, Eye, Handshake, Heart, MessageCircle, Play,
  ShieldCheck, ShoppingBag, Sparkles, Store, Target, Users, Video,
} from 'lucide-react';

const head = { lineHeight: 1.08, letterSpacing: '-0.035em', fontWeight: 900 } as const;
const size = (fontSize: string) => ({ ...head, fontSize });
const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2';
const primaryBtn = `group inline-flex items-center justify-center gap-2 rounded-full bg-[#6D28D9] px-6 py-3 text-sm font-bold text-white transition duration-200 hover:scale-[1.03] hover:bg-[#8B5CF6] sm:px-7 sm:py-3.5 sm:text-base ${focus}`;
const arrow = 'transition-transform duration-300 group-hover:translate-x-1';
const wrap = 'mx-auto max-w-7xl px-5 sm:px-8 lg:px-12';

function Reveal({ children, delay = 0, x = 0, y = 30, scale = 1, className = '', as = 'div' }: {
  children: React.ReactNode; delay?: number; x?: number; y?: number; scale?: number;
  className?: string; as?: 'div' | 'li' | 'section' | 'article';
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        io.disconnect();
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as as React.ElementType;
  const ease = `0.8s cubic-bezier(0.22,1,0.36,1) ${delay}ms`;

  return (
    <Tag ref={ref} className={className} data-shown={shown} style={{
      opacity: shown ? 1 : 0,
      transform: shown ? 'none' : `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
      transition: `opacity ${ease}, transform ${ease}`,
    }}>
      {children}
    </Tag>
  );
}

function BoxPattern() {
  return (
    <svg aria-hidden className="absolute inset-0 -z-10 h-full w-full">
      <defs>
        <pattern id="shuri-boxes" width="100" height="230" patternUnits="userSpaceOnUse" patternTransform="skewY(22) skewX(-14)">
          <path d="M0 1 H100 M0 116 H100 M1 1 V116 M51 116 V231" fill="none" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="#C4B5FD" />
      <rect width="100%" height="100%" fill="url(#shuri-boxes)" style={{ stroke: '#DDD6FE', strokeOpacity: 0.7, strokeWidth: 1.1 }} />
    </svg>
  );
}

const steps = [
  ['Discover', 'Explore products, videos and sellers you will love.'],
  ['Connect', 'Chat directly with sellers and buy with confidence.'],
  ['Buy & Sell', 'Shop for what you love or showcase your own products.'],
  ['Earn & Grow', 'Grow your business and earn by sharing and connecting.'],
];

const fixes = [
  { icon: Video, title: 'Shopping made real', text: 'See products in action through product videos and demos, so you know what you are buying before you pay.', card: 'bg-[#6D28D9] text-white', box: 'bg-white text-black' },
  { icon: Store, title: 'Listing made easy', text: 'Put your products online in minutes and start reaching buyers, without the hassle.', card: 'bg-white text-black', box: 'bg-[#EDE9FE] text-black' },
  { icon: ShieldCheck, title: 'Fraud stopped early', text: 'Shuri, our custom AI, watches for fake listings and suspicious activity to keep buyers and sellers safe.', card: 'bg-[#EDE9FE] text-black', box: 'bg-[#2E1065] text-white' },
];

const audiences = [
  { id: 'shoppers', label: 'Buyers', icon: ShoppingBag, headline: 'Discover more. Shop better.', body: 'Find great products and connect directly with the people selling them.', cta: 'Start exploring', href: '/' },
  { id: 'businesses', label: 'Sellers', icon: Store, headline: 'Your products deserve to be discovered.', body: 'Reach new customers and turn conversations into sales.', cta: 'Start selling', href: '/connectors' },
  { id: 'creators', label: 'Creators', icon: Video, headline: 'Turn your influence into opportunity.', body: 'Share authentic recommendations and earn from the products you promote.', cta: 'Explore opportunities', href: '/connectors' },
  { id: 'connectors', label: 'Connectors', icon: Handshake, headline: 'Make connections. Create value. Earn.', body: 'Introduce businesses to buyers and earn through eligible referrals.', cta: 'Become a connector', href: '/connectors' },
];

const photo = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

function DiscoverScreen() {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="relative flex-1 overflow-hidden rounded-xl bg-[#EDE9FE]">
        <img src={photo('1542291026-7eec264c27ff', 900)} alt="Sneakers available on Koombo" className="h-full w-full object-cover" />
        <div className="absolute inset-0 grid place-items-center bg-black/10">
          <span className="k-pulse grid h-10 w-10 place-items-center rounded-full bg-[#6D28D9] text-white">
            <Play size={16} fill="currentColor" />
          </span>
        </div>
        <span className="absolute bottom-2 left-2 rounded-full bg-[#6D28D9] px-2 py-0.5 text-[10px] font-bold text-white">New drop</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={photo('1524504388940-b1c1722653e1', 200)} alt="Kicks by Ama seller profile" className="h-6 w-6 rounded-full object-cover" />
          <span className="text-xs font-bold">Kicks by Ama</span>
        </div>
        <Heart size={14} />
      </div>
    </div>
  );
}

function ConnectScreen() {
  const msg = 'k-msg max-w-[80%] rounded-2xl px-3 py-2';
  return (
    <div className="flex h-full flex-col justify-end gap-2 text-[11px] font-semibold leading-snug">
      <p className={`${msg} self-start rounded-bl-sm bg-white`} style={{ animationDelay: '500ms' }}>Is the size 43 still available?</p>
      <p className={`${msg} self-end rounded-br-sm bg-[#EDE9FE]`} style={{ animationDelay: '1100ms' }}>Yes! I can have it ready today.</p>
      <p className={`${msg} self-start rounded-bl-sm bg-white`} style={{ animationDelay: '1700ms' }}>Perfect, ordering now!</p>
    </div>
  );
}

function BuyScreen() {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center gap-3 rounded-xl bg-white p-2.5">
        <img src={photo('1543508282-6319a3e2621f', 400)} alt="Air runner sneakers" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
        <div className="min-w-0">
          <p className="truncate text-xs font-bold">Air runner sneakers</p>
          <p className="text-xs text-[#45415A]">Size 43</p>
          <p className="text-sm font-black">GH₵ 850</p>
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-[#45415A]">
          <span>Total</span><span className="font-bold text-black">GH₵ 850</span>
        </div>
        <div className="rounded-full bg-[#6D28D9] py-2.5 text-center text-xs font-bold text-white">Place order</div>
      </div>
    </div>
  );
}

function EarnScreen() {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center gap-2 rounded-xl bg-white p-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#EDE9FE]"><Handshake size={17} /></span>
        <div>
          <p className="text-xs font-bold">Successful connection</p>
          <p className="text-[10px] text-[#45415A]">You helped a business find a buyer.</p>
        </div>
      </div>
      <div className="rounded-xl bg-[#2E1065] p-4 text-white">
        <p className="text-[10px] font-medium text-white/70">Earning opportunity</p>
        <p className="mt-1 text-2xl" style={head}>Earn together</p>
        <p className="mt-2 text-[10px] text-white/70">Discover more ways to participate in commerce.</p>
      </div>
    </div>
  );
}

const screens = [DiscoverScreen, ConnectScreen, BuyScreen, EarnScreen];

const css = `
@keyframes k-rise { from { transform: translateY(110%) } to { transform: none } }
@keyframes k-fade { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
@keyframes k-pop { from { opacity: 0; transform: translateY(24px) scale(.92) } to { opacity: 1; transform: none } }
@keyframes k-img { from { opacity: 0; transform: scale(1.14) } to { opacity: 1; transform: scale(1) } }
@keyframes k-wipe { from { clip-path: inset(0 0 100% 0 round 2rem) } to { clip-path: inset(0 0 0 0 round 2rem) } }
@keyframes k-float { 50% { translate: 0 -9px } }
@keyframes k-pulse { from { box-shadow: 0 0 0 0 rgba(109,40,217,.7) } to { box-shadow: 0 0 0 16px rgba(109,40,217,0) } }
.about-hero-word { animation: k-rise 1s cubic-bezier(.22,1,.36,1) both; font-size: inherit !important; line-height: .92 !important }
.k-fade { animation: k-fade .7s cubic-bezier(.22,1,.36,1) both }
.k-pop { animation: k-pop .9s cubic-bezier(.22,1,.36,1) both }
.k-img { animation: k-img 1.6s cubic-bezier(.22,1,.36,1) both }
.k-wipe { animation: k-wipe 1.2s cubic-bezier(.22,1,.36,1) both }
.k-pop.k-float { animation: k-pop .9s cubic-bezier(.22,1,.36,1) both, k-float 5s ease-in-out infinite }
.k-pulse { animation: k-pulse 1.8s ease-out infinite }
[data-shown='true'] .k-msg { animation: k-fade .5s ease both }
@media (prefers-reduced-motion: reduce) {
  .about-hero-word, .k-fade, .k-pop, .k-img, .k-wipe, .k-float, .k-pulse, .k-msg { animation: none !important }
}
`;

export default function AboutPage() {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const howRef = useRef<HTMLElement>(null);
  const current = audiences[active];
  const CurrentIcon = current.icon;
  const dark = active % 2 === 0;
  const move = (d: number) => setActive((i) => (i + d + audiences.length) % audiences.length);
  const parallax = (n: number) => ({ transform: `translate3d(0, calc(var(--scroll, 0) * ${n}px), 0)` });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty('--progress', String(max > 0 ? Math.min(y / max, 1) : 0));
      if (reduce) {
        root.style.setProperty('--hiw', '1');
        return;
      }
      // Parallax on wide screens only, so nothing overlaps on phones
      root.style.setProperty('--scroll', String(window.innerWidth >= 1024 ? Math.min(y, 900) : 0));
      const section = howRef.current;
      if (section) {
        const rect = section.getBoundingClientRect();
        const p = (window.innerHeight * 0.75 - rect.top) / (rect.height * 0.55);
        root.style.setProperty('--hiw', String(Math.max(0, Math.min(1, p))));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <main ref={rootRef} className="min-h-screen overflow-x-clip bg-white text-black">
      <style>{css}</style>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
        <div className="h-full origin-left bg-[#6D28D9]" style={{ transform: 'scaleX(var(--progress, 0))' }} />
      </div>
      <SiteHeader />

      {/* HERO */}
      <section className={`${wrap} grid items-center gap-12 pb-16 pt-4 sm:gap-14 sm:pb-20 sm:pt-8 lg:grid-cols-[1.2fr_.8fr] lg:pb-24 lg:pt-10`}>
        <div className="relative z-10" style={parallax(0.1)}>
          <h1 style={{ ...size('clamp(2.5rem, 7vw, 5rem)'), fontFamily: 'var(--font-jakarta), sans-serif', lineHeight: 0.94, letterSpacing: '-0.04em', margin: 0 }}>
            {['Buy.', 'Sell.', 'Connect.', 'Earn.'].map((word, i) => (
              <span key={word} className="about-hero-word block" style={{ animationDelay: `${i * 120}ms` }}>{word}</span>
            ))}
          </h1>
          <p className="k-fade mt-5 max-w-xl text-sm font-medium leading-6 text-[#45415A] sm:mt-6 sm:text-base sm:leading-7" style={{ animationDelay: '450ms' }}>
            One connected commerce ecosystem. Discover products, connect with sellers and turn meaningful connections into opportunities.
          </p>
          <div className="k-fade mt-7" style={{ animationDelay: '580ms' }}>
            <Link href="#how-it-works" className={primaryBtn}>See how it works <ArrowRight size={18} className={arrow} /></Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:ml-auto" style={parallax(-0.04)}>
          <div className="k-wipe overflow-hidden rounded-[2rem] bg-[#2E1065] p-2.5 sm:p-3" style={{ animationDelay: '150ms' }}>
            <div className="overflow-hidden rounded-[1.6rem]">
              <img src="/s.jpg" alt="A shopper discovering products from a local business" className="k-img h-[340px] w-full object-cover sm:h-[440px]" />
            </div>
          </div>
          <div className="absolute -left-2 top-8 w-36 sm:-left-8 sm:w-52" style={parallax(-0.1)}>
            <div className="k-pop k-float rounded-2xl bg-[#6D28D9] p-2.5 text-white sm:rounded-3xl sm:p-3" style={{ animationDelay: '800ms' }}>
              <img src={photo('1543508282-6319a3e2621f', 800)} alt="Air runner sneakers" className="h-20 w-full rounded-xl object-cover sm:h-24" />
              <p className="mt-2 text-xs font-extrabold sm:mt-3 sm:text-sm">Air runner sneakers</p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
                <span className="text-xs font-black sm:text-sm">GH₵ 850</span>
                <span className="flex items-center gap-1 text-[10px] font-semibold sm:text-xs">
                  <span className="h-2 w-2 rounded-full bg-white" />Verified seller
                </span>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 right-2 max-w-[230px] sm:-right-5 sm:max-w-[250px]" style={parallax(0.06)}>
            <div className="k-pop k-float flex items-start gap-2.5 rounded-2xl bg-[#2E1065] p-3 sm:gap-3 sm:rounded-3xl sm:p-4" style={{ animationDelay: '1000ms' }}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#6D28D9] text-white sm:h-10 sm:w-10"><MessageCircle size={18} /></span>
              <div>
                <p className="text-xs font-extrabold text-white sm:text-sm">Connect before you buy</p>
                <p className="mt-1 text-[11px] font-medium leading-4 text-white/80 sm:text-xs sm:leading-5">&quot;Yes, it&apos;s in stock. I can send it today.&quot;</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MISSION AND VISION */}
      <section id="our-story" className="scroll-mt-20 pb-14 sm:pb-20">
        <div className={`${wrap} grid gap-4 sm:gap-5 md:grid-cols-2`}>
          {[
            { title: 'Our mission', x: -40, card: 'bg-[#2E1065] text-white', dot: 'bg-[#8B5CF6]', Icon: Target, tag: 'Building Africa’s commerce future', text: 'To make buying and selling in Africa simpler, more social and more rewarding, with AI that helps every business grow.' },
            { title: 'Our vision', x: 40, card: 'bg-[#EDE9FE] text-black', dot: 'bg-[#6D28D9]', Icon: Eye, tag: 'The future of African commerce', text: 'To be Africa’s leading social commerce ecosystem, where people, businesses and AI agents make commerce effortless for everyone.' },
          ].map(({ title, x, card, dot, Icon, tag, text }) => (
            <Reveal key={title} x={x} y={0} as="article">
              <div className={`flex h-full flex-col rounded-[1.5rem] border-2 border-black p-5 sm:rounded-[2rem] sm:p-8 ${card}`}>
                <span aria-hidden className={`block h-[20px] w-[40px] rounded-t-full sm:h-[26px] sm:w-[52px] ${dot}`} />
                <h2 className="-mt-1" style={size('clamp(1.75rem, 4vw, 2.75rem)')}>{title}</h2>
                <p className="mt-3 text-base font-medium leading-7 opacity-85 sm:mt-4 sm:text-lg sm:leading-8">{text}</p>
                <div className="mt-5 flex items-center gap-2 text-sm font-extrabold sm:mt-6 sm:text-base"><Icon size={18} className="shrink-0" />{tag}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SHURI */}
      <section className="relative isolate overflow-hidden bg-[#C4B5FD] py-20 text-[#2E1065] sm:py-28">
        <BoxPattern />
        <div className={wrap}>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-4xl">
              <Reveal>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9] px-4 py-2.5 text-sm font-bold text-white"><Sparkles size={16} />Powered by Shuri, our custom AI</span>
              </Reveal>
              <Reveal delay={100}>
                <h2 className="mt-6" style={size('clamp(2rem, 4.5vw, 3.75rem)')}>We are fixing how the world shops.</h2>
              </Reveal>
              <Reveal delay={200}>
                <p className="mt-5 max-w-2xl text-base font-medium leading-7 sm:text-lg sm:leading-8">Online shopping should feel real, simple and safe. That is what we are building.</p>
              </Reveal>
            </div>
            <Reveal x={48} y={0} delay={300}>
              <div className="flex max-w-[300px] items-start gap-3 rounded-2xl bg-white p-4 text-black">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EDE9FE]"><ShieldCheck size={21} /></span>
                <div>
                  <p className="text-sm font-extrabold">Checked by Shuri</p>
                  <p className="mt-1 text-xs font-medium leading-5 text-[#45415A]">Listing verified. No fraud signals found.</p>
                </div>
              </div>
            </Reveal>
          </div>
          <ul className="mt-12 grid gap-5 sm:mt-14 md:grid-cols-3">
            {fixes.map(({ icon: Icon, title, text, card, box }, i) => (
              <Reveal as="li" key={title} delay={i * 130} y={40}>
                <div className={`h-full rounded-[1.8rem] p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-7 ${card}`}>
                  <span className={`grid h-12 w-12 place-items-center rounded-full ${box}`}><Icon size={23} /></span>
                  <h3 className="mt-5 text-xl sm:text-2xl" style={head}>{title}</h3>
                  <p className="mt-3 text-sm font-medium leading-6 opacity-85 sm:text-base sm:leading-7">{text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" ref={howRef} className="scroll-mt-20 py-16 sm:py-24">
        <div className={wrap}>
          <Reveal><h2 className="max-w-3xl" style={size('clamp(2rem, 4.5vw, 3.75rem)')}>How Koombo works</h2></Reveal>
          <ol className="relative mt-12 grid gap-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-7">
            <li aria-hidden className="absolute left-[12%] right-[12%] top-5 hidden lg:block">
              <div className="border-t-4 border-[#EDE9FE]" />
              <div className="absolute inset-x-0 top-0 h-1 origin-left bg-[#6D28D9]" style={{ transform: 'scaleX(var(--hiw, 0))' }} />
            </li>
            {steps.map(([title, text], i) => {
              const Screen = screens[i];
              return (
                <Reveal as="li" key={title} delay={i * 140} y={45} className="relative text-center">
                  <span className="relative z-10 mx-auto grid h-9 w-9 place-items-center rounded-full bg-[#6D28D9] text-sm font-black text-white ring-8 ring-white">{i + 1}</span>
                  <div className="mx-auto mt-7 w-full max-w-[230px] rounded-[1.8rem] bg-[#2E1065] p-2 text-left">
                    <div className="h-[220px] overflow-hidden rounded-[1.4rem] bg-[#F5F3FF] p-3"><Screen /></div>
                  </div>
                  <h3 className="mt-7 text-xl sm:text-2xl" style={head}>{title}</h3>
                  <p className="mx-auto mt-2.5 max-w-[18rem] text-sm font-medium leading-6 text-[#45415A] sm:text-base sm:leading-7">{text}</p>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      {/* WHO IT IS FOR */}
      <section className="bg-[#F5F3FF] py-16 sm:py-24">
        <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-14`}>
          <div>
            <Reveal><h2 style={size('clamp(2rem, 4.5vw, 3.5rem)')}>One ecosystem. Different opportunities.</h2></Reveal>
            <Reveal delay={100} className="mt-8 flex gap-3">
              {[-1, 1].map((d) => (
                <button key={d} type="button" onClick={() => move(d)} aria-label={d < 0 ? 'Previous audience' : 'Next audience'} className={`grid h-12 w-12 place-items-center rounded-full bg-[#6D28D9] text-white transition hover:scale-105 hover:bg-[#8B5CF6] sm:h-14 sm:w-14 ${focus}`}>
                  {d < 0 ? <ArrowLeft size={22} /> : <ArrowRight size={22} />}
                </button>
              ))}
            </Reveal>
            <Reveal delay={150} className="mt-7">
              <div role="tablist" aria-label="Who Koombo is for" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {audiences.map(({ id, label, icon: Icon }, i) => (
                  <button key={id} role="tab" type="button" aria-selected={i === active} onClick={() => setActive(i)} className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold transition ${focus} ${i === active ? 'bg-[#2E1065] text-white' : 'bg-white text-black hover:bg-[#EDE9FE]'}`}>
                    <Icon size={16} />{label}
                  </button>
                ))}
              </div>
            </Reveal>
          </div>
          <Reveal delay={150} y={40}>
            <div role="tabpanel" key={current.id} className={`k-fade flex min-h-[22rem] flex-col justify-between rounded-[1.8rem] p-6 sm:min-h-[26rem] sm:p-8 ${dark ? 'bg-[#2E1065] text-white' : 'bg-[#EDE9FE] text-black'}`}>
              <div>
                <span className={`grid h-14 w-14 place-items-center rounded-full text-white ${dark ? 'bg-[#6D28D9]' : 'bg-[#2E1065]'}`}><CurrentIcon size={25} /></span>
                <h3 className="mt-6" style={size('clamp(1.75rem, 3vw, 2.75rem)')}>{current.headline}</h3>
                <p className="mt-4 max-w-md text-base font-semibold leading-7 sm:text-lg sm:leading-8">{current.body}</p>
              </div>
              <Link href={current.href} className={`group mt-8 inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white transition hover:scale-[1.03] sm:px-6 sm:py-3 sm:text-base ${focus} ${dark ? 'bg-[#6D28D9] hover:bg-[#8B5CF6]' : 'bg-[#2E1065]'}`}>
                {current.cta}<ArrowRight size={17} className={arrow} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="py-16 sm:py-24">
        <div className={wrap}>
          <Reveal y={50} scale={0.97}>
            <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#2E1065] px-6 py-12 sm:px-12 sm:py-16 lg:flex-row lg:items-center lg:px-14">
              <h2 className="max-w-3xl text-white" style={size('clamp(2rem, 5vw, 4rem)')}>One connection. More opportunities.</h2>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col">
                <Link href="/" className={primaryBtn}>Start exploring <ArrowRight size={18} className={arrow} /></Link>
                <Link href="/connectors" className={`inline-flex items-center justify-center gap-2 rounded-full border-2 border-white px-6 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-black sm:px-7 sm:py-3.5 sm:text-base ${focus}`}>
                  Join the community <Users size={18} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      <Footer />
    </main>
  );
}