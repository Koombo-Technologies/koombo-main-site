'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Bot, SendHorizontal, Sparkles, X } from 'lucide-react';
import { useCookieConsent } from './cookies/CookieConsentProvider';

type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

type ShuriProduct = {
  id: string;
  title: string;
  description?: string;
  price?: number | null;
  currency?: string;
  imageUrl?: string;
  sellerName?: string;
  location?: string;
  availability?: string;
};

export default function ShuriChatButton() {
  const pathname = usePathname();
  const { isReady } = useCookieConsent();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [products, setProducts] = useState<ShuriProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('koombo-shuri-open', handleOpen);
    return () => window.removeEventListener('koombo-shuri-open', handleOpen);
  }, []);

  useEffect(() => {
    if (isOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [isOpen, messages, isLoading]);

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const trimmed = input.trim();

    if (!trimmed || isLoading) {
      return;
    }

    const userMessage = trimmed;
    setInput('');
    setMessages((current) => [...current, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/shuri', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage,
          history: messages.map(({ role, text }) => ({ role, text })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Shuri could not answer right now.');
      }

      setMessages((current) => [...current, { role: 'assistant', text: payload.answer || 'I am ready to help you shop on Koombo.' }]);

      setProducts(Array.isArray(payload.products) ? payload.products.slice(0, 4) : []);

      if (Array.isArray(payload.suggestions) && payload.suggestions.length > 0) {
        const suggestionsText = `Suggested prompts: ${payload.suggestions.join(' • ')}`;
        setMessages((current) => [...current, { role: 'assistant', text: suggestionsText }]);
      }

      if (Array.isArray(payload.products) && payload.products.length > 0) {
        setMessages((current) => [
          ...current,
          {
            role: 'assistant',
            text: 'I found some products that match your query:',
          },
        ]);

        payload.products.forEach((product: ShuriProduct) => {
          setMessages((current) => [
            ...current,
            {
              role: 'assistant',
              text: `${product.title} - ${product.price?.toFixed(2)} ${product.currency || ''} ${
                product.availability ? `(${product.availability})` : ''
              }`,
            },
          ]);
        });
      }
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text:
            error instanceof Error
              ? error.message
              : 'I am having trouble responding right now. Please try again in a moment.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  const isDashboard = pathname.startsWith('/sellers/')
    || pathname.startsWith('/seller/dashboard/')
    || pathname === '/about/connectors/dashboard';

  if (!isReady || isDashboard) {
    return null;
  }

  return (
    <div
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 z-[60] flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5 sm:gap-3"
      style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
    >
      <style>{`
        @keyframes shuri-ping {
          0% { transform: scale(1); opacity: 0.6; }
          80%, 100% { transform: scale(1.8); opacity: 0; }
        }
        .shuri-ping { animation: shuri-ping 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .shuri-ping { animation: none; }
        }
      `}</style>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Shuri AI chat"
          className="flex h-[min(20rem,58dvh)] w-[calc(100vw-1.5rem)] max-w-[20rem] flex-col overflow-hidden rounded-2xl border border-[#BFE6ED] bg-white shadow-[0_16px_48px_rgba(14,116,144,0.28)] sm:h-[min(28rem,calc(100dvh-12rem))] sm:w-[22rem] sm:max-w-none sm:rounded-3xl"
        >
          {/* HEADER */}
          <div className="flex shrink-0 items-center justify-between gap-2 bg-[#0E7490] px-3 py-2 text-white sm:px-4 sm:py-3">
            <div className="flex min-w-0 items-center gap-2">
              <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 sm:h-9 sm:w-9">
                <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold leading-tight sm:text-sm">Shuri AI</p>
                <p className="truncate text-[10px] leading-tight text-cyan-100 sm:text-[11px]">Koombo Personal Agent</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Shuri chat"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>

          {/* MESSAGES */}
          <div
            ref={listRef}
            aria-live="polite"
            className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain bg-[#F2FAFC] p-2.5 sm:space-y-3 sm:p-4"
          >
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
                <p className="text-xl font-extrabold tracking-tight text-[#0E7490] sm:text-2xl">
                  Hey there! I&apos;m Shuri
                </p>
                <p className="text-sm font-bold text-[#0E7490] sm:text-base">How can I help you today?</p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-[13px] leading-5 sm:max-w-[85%] sm:px-3.5 sm:py-2.5 sm:text-sm sm:leading-6 ${
                    message.role === 'user'
                      ? 'bg-[#0E7490] text-white'
                      : 'bg-white text-[#172033] shadow-sm ring-1 ring-[#D6EEF3]'
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-white px-3 py-2 text-[13px] text-[#475569] shadow-sm ring-1 ring-[#D6EEF3] sm:text-sm">
                  Shuri is thinking…
                </div>
              </div>
            )}

            {/* Product Cards */}
            {products.length > 0 && (
              <div className="grid gap-2">
                {products.map((product) => (
                  <article key={product.id} className="flex gap-2.5 rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-[#D6EEF3]">
                    {product.imageUrl && product.imageUrl !== '/logo.png' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.imageUrl} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-[#E5F5F8] text-xs font-bold text-[#0E7490]">Koombo</div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-[#172033]">{product.title}</p>
                      {product.price !== null && product.price !== undefined && (
                        <p className="mt-0.5 text-[13px] font-extrabold text-[#0E7490]">{product.currency || 'GHS'} {Number(product.price).toLocaleString()}</p>
                      )}
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">{product.sellerName || 'Koombo seller'}{product.location ? ` • ${product.location}` : ''}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* INPUT BAR */}
          <form
            onSubmit={sendMessage}
            className="flex shrink-0 items-center gap-2 border-t border-[#D6EEF3] bg-white p-2 sm:px-3 sm:py-3"
          >
            {/* 16px text on phones prevents iOS from zooming the page on focus */}
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask Shuri anything…"
              enterKeyHint="send"
              autoComplete="off"
              className="h-9 min-w-0 flex-1 rounded-full border border-[#E5E7EB] bg-[#F2FAFC] px-3.5 text-base text-[#111827] outline-none transition focus:border-[#0E7490] focus:ring-2 focus:ring-cyan-200 sm:h-10 sm:text-sm"
              aria-label="Ask Shuri a question"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0E7490] text-white transition hover:bg-[#155E75] disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:w-10"
              aria-label="Send message to Shuri"
            >
              <SendHorizontal className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Launcher: hidden while open on phones (the header has a close button) */}
      {isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close Shuri chat"
          className="hidden h-14 w-14 place-items-center rounded-full border-2 border-white bg-[#0E7490] text-white shadow-[0_10px_30px_rgba(14,116,144,0.45)] transition duration-200 hover:scale-105 hover:bg-[#155E75] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 sm:grid"
        >
          <X className="h-6 w-6" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Shuri chat"
          className="group flex h-12 items-center rounded-full border-2 border-white bg-[#0E7490] p-1 pr-4 text-white shadow-[0_0_0_3px_rgba(14,116,144,0.2),0_12px_32px_rgba(14,116,144,0.45)] transition duration-200 hover:scale-105 hover:bg-[#155E75] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 motion-reduce:transition-none sm:h-14 sm:p-1.5 sm:pr-5"
        >
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[#0E7490] sm:h-11 sm:w-11">
            <span aria-hidden className="shuri-ping absolute inset-0 rounded-full bg-cyan-300" />
            <Bot className="relative h-5 w-5 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 sm:h-6 sm:w-6" />
          </span>
          <span className="whitespace-nowrap pl-2 text-sm font-extrabold tracking-wide sm:pl-2.5 sm:text-base">
            Ask Shuri
          </span>
        </button>
      )}
    </div>
  );
}