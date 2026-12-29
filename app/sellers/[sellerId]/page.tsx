"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getApiBaseUrl } from "../../../lib/auth-config";
import { connectSellerTelegram, createConnectNonce, openTelegramDeepLink, pollTelegramConnect } from "../../../lib/telegram-connect";

type SellerProfile = {
  id?: string; _id?: string; fullName?: string; businessName?: string; email?: string; phone?: string;
  bio?: string; location?: string; categories?: string[]; status?: string; telegramConnected?: boolean;
  avatarUrl?: string; coverUrl?: string;
};
type Listing = {
  _id?: string; id?: string; title?: string; name?: string; price?: number; status?: string;
  isActive?: boolean; stock?: number; category?: string; createdAt?: string; images?: (string | { url?: string })[]; imageUrl?: string; image?: string; soldAt?: string; updatedAt?: string;
};
type Tab = "Home" | "Messages" | "Listings" | "Orders" | "Insights" | "Profile";
type Period = "Today" | "Week" | "Month" | "Year";
type SellerConversation = {
  conversation: { _id: string; lastMessageAt?: string; listingId: string };
  listingTitle: string;
  lastMessage: { senderType: string; text?: string; createdAt?: string } | null;
};
type InboxMessage = { senderType: string; text?: string; createdAt?: string; attachments?: string[] };

const money = (value: number) =>
  `GH₵${Number(value || 0).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const initials = (value: string) =>
  value.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "KS";
const getToken = () =>
  (typeof window !== "undefined" && (localStorage.getItem("seller_token") || localStorage.getItem("token"))) || "";
const clearSession = () =>
  ["seller_token", "token", "seller_id", "sellerId", "koombo_seller_session"].forEach((k) => localStorage.removeItem(k));

/* Shrinks images before upload */
async function compressImage(file: File, maxSize = 1280): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image."))), "image/jpeg", 0.82)
  );
}

const ICONS: Record<string, string> = {
  Home: "M3.5 10.8 12 3.5l8.5 7.3V20h-5v-6h-7v6h-5z",
  Messages: "M21 11.5a8.4 8.4 0 0 1-9 8.5 9.5 9.5 0 0 1-4-.9L3 21l1.9-4.7A8.2 8.2 0 0 1 3 11.5 8.5 8.5 0 1 1 21 11.5z",
  Listings: "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z",
  Orders: "M5.5 8h13l-1 12.5h-11zM8.5 8V7a3.5 3.5 0 0 1 7 0v1",
  Profile: "M12 12.2a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zM4 20.5c.5-3.8 3.6-6 8-6s7.5 2.2 8 6z",
  Plus: "M12 5v14M5 12h14",
  Bell: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M10 21h4",
  Insights: "M4 20v-6h3v6zM10.5 20V9h3v11zM17 20V4h3v16z",
  Share: "M8 11l8-4M8 13l8 4M5 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  Promo: "M4 10v4h3l9 5V5l-9 5zM19 9v6M8 15v5",
  Search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5",
  Store: "M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16",
};

function Icon({ name, className = "h-5 w-5", active = false }: { name: string; className?: string; active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={active ? "currentColor" : "none"} fillOpacity={0.2}
      stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / duration));
      setValue(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function buildBuckets(listings: Listing[], period: Period) {
  const now = new Date();
  const dates = listings.map((l) => new Date(l.createdAt || "")).filter((d) => !isNaN(d.getTime()));
  let labels: string[];
  let counts: number[];
  if (period === "Today") {
    labels = ["12a", "4a", "8a", "12p", "4p", "8p"];
    counts = Array(6).fill(0);
    dates.forEach((d) => { if (d.toDateString() === now.toDateString()) counts[Math.floor(d.getHours() / 4)]++; });
  } else if (period === "Week") {
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(now.getDate() - (6 - i)); return d; });
    labels = days.map((d) => ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][d.getDay()]);
    counts = days.map((day) => dates.filter((d) => d.toDateString() === day.toDateString()).length);
  } else if (period === "Month") {
    labels = ["W1", "W2", "W3", "W4"];
    counts = Array(4).fill(0);
    dates.forEach((d) => {
      const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
      if (diff >= 0 && diff < 28) counts[3 - Math.floor(diff / 7)]++;
    });
  } else {
    labels = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
    counts = Array(12).fill(0);
    dates.forEach((d) => { if (d.getFullYear() === now.getFullYear()) counts[d.getMonth()]++; });
  }
  return { labels, counts };
}

const CSS = `
.rise { animation: rise .5s cubic-bezier(.2,.9,.3,1.15) both; animation-delay: calc(var(--i, 0) * 60ms); }
@keyframes rise { from { opacity: 0; transform: translateY(18px) scale(.95); } }
.bar { transform-origin: bottom; animation: bar .6s cubic-bezier(.3,1.4,.5,1) both; }
@keyframes bar { from { transform: scaleY(0); } }
.shine { background: linear-gradient(100deg,#eee 40%,#f8f8f8 50%,#eee 60%) 0 0/200% 100%; animation: shine 1.2s linear infinite; }
@keyframes shine { to { background-position: -200% 0; } }
.kd button, .kd a, .kd label { transition: transform .2s cubic-bezier(.3,1.6,.5,1), background-color .2s, color .2s; -webkit-tap-highlight-color: transparent; }
.kd button:active, .kd a:active, .kd label:active { transform: scale(.94); }
.kd :focus-visible { outline: 3px solid #5420A8; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .kd * { animation: none !important; transition: none !important; } }
`;

const box = "rounded-3xl border border-[#F0EDF4] bg-white shadow-[0_8px_28px_rgba(35,16,64,.055)]";
const solid = "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-0 bg-[#5420A8] px-5 text-[15px] font-bold text-white no-underline disabled:opacity-60";
const field = "w-full rounded-xl border border-[#CFC8E0] bg-white px-3 py-3 text-[16px] text-[#1E1033]";

function Avatar({ src, label, size = "h-11 w-11" }: { src?: string; label: string; size?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`${size} shrink-0 rounded-2xl bg-white object-cover`} />
  ) : (
    <div className={`grid ${size} shrink-0 place-items-center rounded-2xl bg-[#1E1033] text-[15px] font-bold text-white`}>{initials(label)}</div>
  );
}

/* Pinterest-style pin: photo first, details underneath */
function ListingCard({ listing, index }: { listing: Listing; index: number }) {
  const title = listing.title || listing.name || "Untitled listing";
  const status = listing.status || (listing.isActive ? "active" : "draft");
  const first = listing.images?.[0];
  const photo = (typeof first === "string" ? first : first?.url) || listing.imageUrl || listing.image;
  const shape = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]"][index % 3];
  const tint = ["bg-[#EFE8FB]", "bg-[#DDF3F4]", "bg-[#FFF0D6]", "bg-[#FDE7EC]"][index % 4];
  return (
    <article className="rise mb-4 break-inside-avoid" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
      <div className={`relative overflow-hidden rounded-[20px] ${shape} ${tint}`}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full place-items-center text-[44px] font-extrabold text-[#5420A8]/40">{title[0]?.toUpperCase()}</span>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold capitalize shadow-sm">{status.replace(/_/g, " ")}</span>
      </div>
      <h3 className="m-0 mt-2 line-clamp-2 text-[14px] font-semibold leading-snug">{title}</h3>
      <p className="m-0 text-[13px] text-[#717171]">{listing.category || "Other"}, {listing.stock ?? 0} in stock</p>
      <p className="m-0 text-[17px] font-bold">{money(Number(listing.price || 0))}</p>
    </article>
  );
}

const soldTime = (l: Listing) => new Date(l.soldAt || l.updatedAt || l.createdAt || 0).getTime();

/* Seven points covering the last `days` days, compared with the period before */
function buildSales(sold: Listing[], days: number) {
  const now = Date.now();
  const span = days * 86400000;
  const values: number[] = Array(7).fill(0);
  let previous = 0;
  sold.forEach((l) => {
    const age = now - soldTime(l);
    if (age >= 0 && age < span) values[6 - Math.floor((age / span) * 7)] += Number(l.price || 0);
    else if (age >= span && age < span * 2) previous += Number(l.price || 0);
  });
  const total = values.reduce((a, b) => a + b, 0);
  const max = Math.max(1, ...values);
  const points = values.map((v, i) => [7 + i * 51, 88 - (v / max) * 78]);
  const line = points.map(([x, y], i) => (i ? `C${x - 25} ${points[i - 1][1]} ${x - 25} ${y} ${x} ${y}` : `M${x} ${y}`)).join(" ");
  const labels = values.map((_, i) =>
    new Date(now - ((6 - i) * span) / 7).toLocaleDateString("en-GB", days === 7 ? { weekday: "short" } : { day: "numeric", month: "short" })
  );
  return { points, line, labels, total, change: previous ? Math.round(((total - previous) / previous) * 100) : null };
}

export default function SellerDashboardPage() {
  const params = useParams<{ sellerId: string }>();
  const router = useRouter();
  const sellerId = String(params?.sellerId || "");
  const [tab, setTab] = useState<Tab>("Home");
  const [period, setPeriod] = useState<Period>("Week");
  const [seller, setSeller] = useState<SellerProfile | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [greeting, setGreeting] = useState("Welcome back");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"avatar" | "cover" | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [form, setForm] = useState({ fullName: "", businessName: "", phone: "", location: "", bio: "" });
  const [formCategories, setFormCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [range, setRange] = useState(7);
  const [conversations, setConversations] = useState<SellerConversation[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState("");
  const [conversationMessages, setConversationMessages] = useState<InboxMessage[]>([]);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [telegramBusy, setTelegramBusy] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [telegramMessage, setTelegramMessage] = useState("");
  const [selectedMessageChannels, setSelectedMessageChannels] = useState<string[]>(["telegram"]);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [messageAlert, setMessageAlert] = useState("");
  const [browserNotificationsEnabled, setBrowserNotificationsEnabled] = useState(false);
  const seenMessageTimes = useMemo(() => new Map<string, string>(), []);

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");
  }, []);

  useEffect(() => {
    const fragmentToken = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("seller_token");
    const token = fragmentToken || getToken();
    if (!token) {
      router.replace("/seller/signin");
      return;
    }
    if (fragmentToken) {
      localStorage.setItem("seller_token", fragmentToken);
      localStorage.setItem("token", fragmentToken);
      window.history.replaceState(null, "", window.location.pathname);
    }
    if (!localStorage.getItem("seller_id") && sellerId) localStorage.setItem("seller_id", sellerId);

    const options: RequestInit = { credentials: "include", headers: { Authorization: `Bearer ${token}` } };
    const load = async () => {
      try {
        const [dash, list] = await Promise.all([
          fetch(`${getApiBaseUrl()}/api/sellers/auth/dashboard`, options),
          fetch(`${getApiBaseUrl()}/api/listings?sellerId=${encodeURIComponent(sellerId)}&limit=100`, options),
        ]);
        if (!dash.ok) {
          const data = await dash.json().catch(() => null);
          if (dash.status === 401) {
            clearSession();
            router.replace("/seller/signin");
            return;
          }
          throw new Error(data?.error || "Seller sign-in is required.");
        }
        const found = (await dash.json())?.seller || null;
        const canonicalId = String(found?.id || found?._id || sellerId);
        if (canonicalId && canonicalId !== sellerId) {
          localStorage.setItem("seller_id", canonicalId);
          localStorage.setItem("sellerId", canonicalId);
          window.history.replaceState(null, "", `/seller/dashboard/${encodeURIComponent(canonicalId)}`);
        }
        setSeller(found);
        if (list.ok) {
          const data = await list.json().catch(() => null);
          setListings(Array.isArray(data?.data) ? data.data : []);
        }
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to load your seller dashboard.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [router, sellerId]);

  // Keep the seller inbox fresh while the dashboard is open. Telegram remains
  // the push channel when the seller is away from the web app.
  useEffect(() => {
    let active = true;
    let initialized = false;
    const refreshInbox = async () => {
      const token = getToken();
      if (!token) return;
      try {
        const response = await fetch(`${getApiBaseUrl()}/api/sellers/conversations?limit=20`, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = await response.json();
        const items: SellerConversation[] = Array.isArray(data?.data) ? data.data : [];
        if (!active) return;
        let freshCount = 0;
        for (const item of items) {
          const id = item.conversation?._id;
          const latest = item.lastMessage;
          if (!id || !latest || latest.senderType !== "buyer") continue;
          const stamp = latest.createdAt || item.conversation.lastMessageAt || "";
          const previous = seenMessageTimes.get(id);
          if (initialized && stamp && stamp !== previous) {
            freshCount += 1;
            if (browserNotificationsEnabled && typeof Notification !== "undefined" && Notification.permission === "granted") {
              new Notification(`New message about ${item.listingTitle || "your listing"}`, {
                body: latest.text || "A buyer sent an attachment.",
                tag: `koombo-message-${id}`,
              });
            }
          }
          seenMessageTimes.set(id, stamp);
        }
        if (freshCount) {
          setUnreadMessages((count) => count + freshCount);
          setMessageAlert(freshCount === 1 ? "New buyer message received." : `${freshCount} new buyer messages received.`);
        }
        setConversations(items);
        initialized = true;
      } catch {
        // A temporary network error should not interrupt the seller dashboard.
      }
    };
    void refreshInbox();
    const timer = window.setInterval(() => void refreshInbox(), 4000);
    return () => { active = false; window.clearInterval(timer); };
  }, [browserNotificationsEnabled, seenMessageTimes]);

  useEffect(() => {
    if (!selectedConversationId) {
      setConversationMessages([]);
      return;
    }
    let active = true;
    const refreshMessages = async () => {
      try {
        const response = await fetch(`${getApiBaseUrl()}/api/sellers/conversations/${encodeURIComponent(selectedConversationId)}/messages?limit=100`, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        const data = await response.json().catch(() => null);
        if (active && response.ok) setConversationMessages(Array.isArray(data?.messages) ? data.messages : []);
      } catch { /* Retry on the next poll. */ }
    };
    void refreshMessages();
    const timer = window.setInterval(() => void refreshMessages(), 4000);
    return () => { active = false; window.clearInterval(timer); };
  }, [selectedConversationId]);

  function startEditing() {
    setForm({
      fullName: seller?.fullName || "",
      businessName: seller?.businessName || "",
      phone: seller?.phone || "",
      location: seller?.location || "",
      bio: seller?.bio || "",
    });
    setFormCategories(seller?.categories || []);
    setNewCategory("");
    setNotice(null);
    setEditing(true);
  }

  function addCategory() {
    const value = newCategory.trim();
    if (value && !formCategories.some((c) => c.toLowerCase() === value.toLowerCase()) && formCategories.length < 8) {
      setFormCategories([...formCategories, value]);
    }
    setNewCategory("");
  }

  async function saveProfile() {
    if (!form.fullName.trim() || !form.businessName.trim()) {
      setNotice({ type: "err", text: "Your name and shop name are required." });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const payload = { ...form, categories: formCategories };
      const res = await fetch(`${getApiBaseUrl()}/api/sellers/auth/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Could not save your changes.");
      setSeller((prev) => ({ ...(prev || {}), ...payload, ...(data?.seller || {}) }));
      setEditing(false);
      setNotice({ type: "ok", text: "Profile updated." });
    } catch (cause) {
      setNotice({ type: "err", text: cause instanceof Error ? cause.message : "Could not save your changes." });
    } finally {
      setSaving(false);
    }
  }

  async function uploadImage(kind: "avatar" | "cover", file?: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice({ type: "err", text: "Please choose an image file." });
      return;
    }
    setUploading(kind);
    setNotice(null);
    try {
      const blob = await compressImage(file, kind === "cover" ? 1600 : 640);
      const body = new FormData();
      body.append("image", blob, `${kind}.jpg`);
      body.append("kind", kind);
      const res = await fetch(`${getApiBaseUrl()}/api/sellers/auth/profile/image`, {
        method: "POST",
        credentials: "include",
        headers: { Authorization: `Bearer ${getToken()}` },
        body,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.url) throw new Error(data?.error || "Upload failed. Try again.");
      setSeller((prev) => ({ ...(prev || {}), [kind === "avatar" ? "avatarUrl" : "coverUrl"]: data.url }));
      setNotice({ type: "ok", text: kind === "avatar" ? "Shop photo updated." : "Cover photo updated." });
    } catch (cause) {
      setNotice({ type: "err", text: cause instanceof Error ? cause.message : "Upload failed." });
    } finally {
      setUploading(null);
    }
  }

  async function signOut() {
    const token = getToken();
    try {
      await fetch(`${getApiBaseUrl()}/api/sellers/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } finally {
      clearSession();
      router.replace("/seller/signin");
    }
  }

  async function connectTelegram() {
    const token = getToken();
    const currentSellerId = String(seller?.id || seller?._id || sellerId);
    if (!token || !currentSellerId) {
      setTelegramMessage("Sign in again before linking Telegram.");
      return;
    }
    setTelegramBusy(true);
    setTelegramMessage("Opening Telegram connection…");
    try {
      const nonce = createConnectNonce();
      const link = await connectSellerTelegram({ sellerId: currentSellerId, token, nonce });
      if (link.alreadyConnected) {
        setSeller((previous) => ({ ...(previous || {}), telegramConnected: true }));
        setTelegramMessage("Telegram is already connected. Buyer messages will be sent there.");
        return;
      }
      openTelegramDeepLink(link.telegramLink);
      setTelegramMessage("Telegram opened. Tap Start in the Koombo bot to finish linking.");
      let attempts = 0;
      const timer = window.setInterval(async () => {
        attempts += 1;
        const status = await pollTelegramConnect({ nonce });
        if (status?.connected || status?.status === "connected") {
          window.clearInterval(timer);
          setSeller((previous) => ({ ...(previous || {}), telegramConnected: true }));
          setTelegramMessage("Telegram connected. New buyer messages will be sent there instantly.");
        } else if (status?.status === "conflict" || status?.status === "expired" || attempts >= 300) {
          window.clearInterval(timer);
          setTelegramMessage(status?.status === "conflict"
            ? "That Telegram account is linked to another Koombo seller. Disconnect it from that seller first."
            : status?.status === "expired"
              ? "This connection link expired. Tap Connect Telegram to get a new one."
              : "Telegram is not linked yet. You can try again whenever you are ready.");
        }
      }, 3000);
    } catch (cause) {
      setTelegramMessage(cause instanceof Error ? cause.message : "Unable to connect Telegram. Try again.");
    } finally {
      setTelegramBusy(false);
    }
  }

  async function sendSellerReply() {
    const text = replyText.trim();
    if (!selectedConversationId || !text || sendingReply) return;
    setSendingReply(true);
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/sellers/conversations/${encodeURIComponent(selectedConversationId)}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ text }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || "Could not send your reply.");
      setConversationMessages((messages) => [...messages, data.message]);
      setReplyText("");
      setNotice({ type: "ok", text: "Reply sent to the buyer." });
    } catch (cause) {
      setNotice({ type: "err", text: cause instanceof Error ? cause.message : "Could not send your reply." });
    } finally {
      setSendingReply(false);
    }
  }

  async function enableBrowserNotifications() {
    if (typeof Notification === "undefined") {
      setNotice({ type: "err", text: "This browser does not support desktop notifications." });
      return;
    }
    const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
    if (permission === "granted") {
      setBrowserNotificationsEnabled(true);
      setNotice({ type: "ok", text: "Browser message notifications are on while this dashboard is open." });
    } else {
      setNotice({ type: "err", text: "Allow notifications in your browser settings to receive message alerts." });
    }
  }

  const activeListings = listings.filter((i) => i.status === "active" || i.status === "approved" || i.isActive);
  const soldListings = listings.filter((i) => i.status === "sold");
  const pendingListings = listings.filter((i) => i.status === "pending" || i.status === "pending_review");
  const animatedRevenue = useCountUp(loading ? 0 : soldListings.reduce((sum, i) => sum + Number(i.price || 0), 0));
  const name = seller?.businessName || seller?.fullName || "Your shop";
  const firstName = seller?.fullName?.split(" ")[0] || "Seller";
  const periods: Period[] = ["Today", "Week", "Month", "Year"];
  const chart = useMemo(() => buildBuckets(listings, period), [listings, period]);
  const chartMax = Math.max(1, ...chart.counts);
  const peak = chart.counts.indexOf(Math.max(...chart.counts));
  const sellThrough = listings.length ? Math.round((soldListings.length / listings.length) * 100) : 0;
  const categoryStats = useMemo(() => {
    const map = new Map<string, number>();
    listings.forEach((l) => map.set(l.category || "Other", (map.get(l.category || "Other") || 0) + 1));
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([label, count]) => ({ label, count, pct: Math.round((count / Math.max(1, listings.length)) * 100) }));
  }, [listings]);

  const list = (items: Listing[]) =>
    items.length ? (
      <div className="columns-2 gap-3 md:columns-3 lg:columns-4">{items.map((l, i) => <ListingCard key={l._id || l.id} listing={l} index={i} />)}</div>
    ) : (
      <div className="py-8 text-center">
        <p className="mb-4 mt-0 text-[14px] text-[#6B6480]">No items yet. Add your first one to start selling.</p>
        <Link href="/seller/create-listing" className={solid}>Add item</Link>
      </div>
    );

  const groups: Record<string, Listing[]> = { All: listings, Active: activeListings, Pending: pendingListings, Sold: soldListings };
  const shown = groups[filter].filter((l) => `${l.title || l.name} ${l.category}`.toLowerCase().includes(query.trim().toLowerCase()));

  const [sales, storePath] = [buildSales(soldListings, range), `/store/${encodeURIComponent(seller?.id || seller?._id || sellerId)}`];
  const shareStore = () => setShareOpen(true);
  const storeUrl = typeof window !== "undefined" ? `${window.location.origin}${storePath}` : storePath;
  const shareText = `Check out ${name} on Koombo!`;
  const shareTargets = [
    { name: "WhatsApp", detail: "Share with chats and groups", icon: "W", className: "bg-[#25D366]", href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${storeUrl}`)}` },
    { name: "Facebook", detail: "Post to your Facebook feed", icon: "f", className: "bg-[#1877F2]", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(storeUrl)}` },
    { name: "Instagram", detail: "Copy your link for Instagram", icon: "◎", className: "bg-gradient-to-br from-[#833AB4] via-[#E1306C] to-[#FCAF45]", href: "" },
    { name: "Telegram", detail: "Send to Telegram contacts", icon: "➤", className: "bg-[#229ED9]", href: `https://t.me/share/url?url=${encodeURIComponent(storeUrl)}&text=${encodeURIComponent(shareText)}` },
    { name: "X", detail: "Share a post on X", icon: "𝕏", className: "bg-[#171717]", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(storeUrl)}&text=${encodeURIComponent(shareText)}` },
  ];
  const copyStoreLink = async () => {
    try { await navigator.clipboard.writeText(storeUrl); setShareOpen(false); setNotice({ type: "ok", text: "Store link copied." }); }
    catch { setNotice({ type: "err", text: "Couldn’t copy your store link." }); }
  };

  const upload = (kind: "avatar" | "cover", text: string, cls: string) => (
    <label className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-xl px-4 text-[14px] font-bold ${cls}`}>
      {uploading === kind ? "Uploading…" : text}
      <input type="file" accept="image/*" className="sr-only" disabled={uploading !== null}
        onChange={(e) => { void uploadImage(kind, e.target.files?.[0]); e.target.value = ""; }} />
    </label>
  );

  return (
    <main className="kd min-h-screen bg-[#F6F5FA] text-[#1E1033] antialiased">
      <style>{CSS}</style>
      <div className="min-h-screen w-full lg:flex">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-50 hidden w-[264px] flex-col border-r border-[#EAE6F1] bg-white px-5 py-7 shadow-[8px_0_30px_rgba(35,16,64,.03)] lg:flex">
          <div className="flex items-center gap-3 px-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Koombo logo" className="h-11 w-11 object-contain" />
            <div>
              <p className="m-0 text-[22px] font-extrabold leading-none tracking-tight">Koombo</p>
              <p className="m-0 mt-1 text-[12px] font-medium text-[#8A8298]">Seller workspace</p>
            </div>
          </div>

          <div className="mt-10 px-2">
            <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[.18em] text-[#A39BAD]">Workspace</p>
            <nav aria-label="Desktop seller navigation" className="space-y-1.5">
              {([["Home", "Overview", "Home"], ["Messages", "Messages", "Messages"], ["Listings", "Products", "Listings"], ["Orders", "Orders", "Orders"], ["Insights", "Insights", "Insights"], ["Profile", "My profile", "Profile"]] as const).map(([key, label, icon]) => {
                const active = tab === key;
                return (
                  <button key={key} type="button"
                    onClick={() => { setTab(key); if (key === "Messages") setUnreadMessages(0); }}
                    aria-current={active ? "page" : undefined}
                    className={`group flex min-h-[50px] w-full items-center gap-3 rounded-2xl px-3.5 text-left text-[14px] font-bold transition-all duration-200 ${active ? "bg-[#F0E9FB] text-[#5420A8] shadow-sm" : "bg-transparent text-[#716A7E] hover:bg-[#F8F6FB] hover:text-[#5420A8]"}`}>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${active ? "bg-white text-[#5420A8]" : "bg-[#F6F4F9] text-[#8A8298] group-hover:text-[#5420A8]"}`}>
                      <Icon name={icon} active={active} className="h-[19px] w-[19px]" />
                    </span>
                    <span className="flex-1">{label}</span>
                    {key === "Messages" && unreadMessages > 0 && (
                      <span className="grid min-h-5 min-w-5 place-items-center rounded-full bg-[#C4264A] px-1.5 text-[10px] font-extrabold text-white">{unreadMessages > 9 ? "9+" : unreadMessages}</span>
                    )}
                    {active && <span className="h-5 w-1 rounded-full bg-[#5420A8]" />}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-[#F2EAFB] to-[#E6F6F6] p-4">
              <div className="mb-2 grid h-9 w-9 place-items-center rounded-xl bg-white text-[#5420A8] shadow-sm"><Icon name="Store" /></div>
              <p className="m-0 truncate text-[13px] font-extrabold">{name}</p>
              <p className="mb-3 mt-1 text-[11px] leading-relaxed text-[#716A7E]">Your Koombo storefront is ready to grow.</p>
              <button type="button" onClick={shareStore} className="min-h-9 w-full rounded-xl border-0 bg-white text-[12px] font-extrabold text-[#5420A8] shadow-sm hover:bg-[#5420A8] hover:text-white">Share your store</button>
            </div>
            <div className="flex items-center gap-3 border-t border-[#EEEAF3] px-1 pt-4">
              <Avatar src={seller?.avatarUrl} label={name} size="h-10 w-10" />
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-[13px] font-extrabold">{seller?.fullName || "Seller account"}</p>
                <p className="m-0 mt-0.5 truncate text-[11px] text-[#8A8298]">{seller?.email || "Koombo seller"}</p>
              </div>
              <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="grid h-9 w-9 place-items-center rounded-xl border-0 bg-[#F8F5FA] text-[#8A8298] hover:bg-[#FDE3E8] hover:text-[#A91D3D]">
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 17l5-5-5-5M15 12H3M21 4v16" /></svg>
              </button>
            </div>
          </div>
        </aside>

        {/* Main dashboard canvas */}
        <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#F8F7FB] pb-[calc(env(safe-area-inset-bottom)+104px)] lg:ml-[264px] lg:min-h-screen lg:pb-10">
          <div className="h-[env(safe-area-inset-top)] lg:hidden" />

        <header className="bg-gradient-to-bl from-[#D9F3F5] via-white to-white px-4 pb-5 pt-4 lg:flex lg:min-h-[154px] lg:items-center lg:justify-between lg:px-10 lg:py-8">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <div className="flex min-w-0 items-center gap-3">
              {/* The Koombo logo is shown here on mobile only; desktop branding lives in the sidebar. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="Koombo logo" className="h-11 w-11 shrink-0 object-contain" />
              <div className="min-w-0">
                <p className="m-0 text-[22px] font-extrabold leading-none tracking-tight">Koombo</p>
                <p className="m-0 mt-1 text-[13px] text-[#6B6480]">Seller</p>
              </div>
            </div>
            <button type="button" onClick={() => setTab("Profile")} aria-label="Open profile" title="My profile"
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 bg-white shadow-sm transition-all duration-200 ${tab === "Profile" ? "border-[#5420A8] ring-4 ring-[#5420A8]/10" : "border-white hover:border-[#DCCCF4]"}`}>
              <Avatar src={seller?.avatarUrl} label={name} size="h-10 w-10" />
            </button>
          </div>
          <div className="mt-4 lg:mt-0">
            <p className="mb-1 hidden text-[11px] font-extrabold uppercase tracking-[.18em] text-[#8A8298] lg:block">Seller workspace</p>
            <h1 className="m-0 text-[24px] font-bold leading-tight lg:text-[30px] lg:tracking-tight">
              {tab === "Home" ? <>{greeting}, {firstName}! <span aria-hidden="true">👋</span></> : tab === "Listings" ? "Products" : tab}
            </h1>
            {tab === "Home" && <p className="m-0 text-[13px] font-semibold text-[#6B6480] lg:text-[14px]">Grow your business with Koombo</p>}
          </div>
          <div className="mt-4 hidden items-center gap-3 lg:mt-0 lg:flex">
            <Link href="/seller/create-listing" className={`${solid} min-h-[46px] rounded-xl px-5 shadow-[0_8px_18px_rgba(84,32,168,.2)]`}>
              <Icon name="Plus" className="h-4 w-4" /> Add product
            </Link>
          </div>
        </header>

        {tab === "Listings" && (
          <div className="sticky top-0 z-30 bg-white/90 px-4 py-2 backdrop-blur-md">
            <label className="flex items-center gap-3 rounded-full border border-[#E4E4E4] bg-white px-5 shadow-[0_6px_20px_rgba(0,0,0,.1)]">
              <Icon name="Search" />
              <input type="search" aria-label="Search your items" placeholder="Search your items" value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-w-0 flex-1 border-0 bg-transparent py-3.5 text-[16px] outline-none" />
            </label>
          </div>
        )}

        <div key={tab} className="rise mx-auto w-full max-w-[1600px] space-y-5 px-4 pt-4 sm:px-6 lg:space-y-6 lg:px-10 lg:pt-8">
          {loading ? (
            <div aria-label="Loading" className="space-y-4">
              <div className="h-64 shine rounded-3xl" />
              <div className="h-40 shine rounded-2xl" />
            </div>
          ) : error ? (
            <div role="alert" className={`${box} p-5`}>
              <strong>Your dashboard didn’t load</strong>
              <p className="text-[14px] text-[#C4264A]">{error}</p>
              <Link href="/seller/signin" className={solid}>Sign in again</Link>
            </div>
          ) : (
            <>
              {notice && (
                <p role="status" className={`m-0 rounded-xl p-3 text-[14px] font-bold ${notice.type === "ok" ? "bg-[#D5F1F3] text-[#08666E]" : "bg-[#FDE3E8] text-[#A91D3D]"}`}>{notice.text}</p>
              )}

              {messageAlert && (
                <button type="button" onClick={() => { setTab("Messages"); setUnreadMessages(0); setMessageAlert(""); }} className="w-full rounded-xl border-0 bg-[#E4F6F7] p-3 text-left text-[14px] font-bold text-[#08666E]">
                  {messageAlert} <span className="underline">Open inbox</span>
                </button>
              )}

{tab === "Home" && (
  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start xl:gap-6 [&>*]:min-w-0">
    <section className="rounded-3xl bg-gradient-to-br from-[#6B2FD0] to-[#2A0F5C] p-5 text-white shadow-[0_14px_30px_rgba(84,32,168,.22)] lg:min-h-[210px] lg:p-7">
      <div className="flex items-center gap-3">
        <Icon name="Store" className="h-10 w-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[13px] text-white/75">Your store</p>
          <h2 className="m-0 break-words text-[20px] font-extrabold leading-tight">{name}</h2>
          {seller?.status && <p className="m-0 text-[12px] capitalize text-white/75">Seller status: {seller.status}</p>}
        </div>
      </div>
      <dl className="m-0 mt-5 grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] divide-x divide-white/25">
        {[["Total sales", money(animatedRevenue)], ["Sold items", soldListings.length], ["Active", activeListings.length]].map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col-reverse px-2.5 first:pl-0">
            <dt className="text-[12px] text-white/75">{label}</dt>
            <dd className="m-0 break-words text-[clamp(14px,4.2vw,18px)] font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>

    <section className={`${box} p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 flex items-center gap-2 text-[16px] font-bold"><Icon name="Insights" /> Sales performance</h2>
        <div className="flex rounded-full bg-[#F2F0F7] p-1">
          {[7, 30, 90].map((d) => (
            <button key={d} type="button" aria-pressed={range === d} onClick={() => setRange(d)}
              className={`min-h-[36px] rounded-full border-0 px-3 text-[13px] font-bold ${range === d ? "bg-[#5420A8] text-white" : "bg-transparent text-[#6B6480]"}`}>{d}D</button>
          ))}
        </div>
      </div>
      <p className="m-0 mt-2 text-[28px] font-extrabold tracking-tight">{money(sales.total)}</p>
      <p className="m-0 text-[13px] text-[#6B6480]">
        {sales.change === null ? `Last ${range} days` : <><b className={sales.change < 0 ? "text-[#C4264A]" : "text-[#0B8A5C]"}>{sales.change > 0 ? "+" : ""}{sales.change}%</b> from the previous {range} days</>}
      </p>
      <svg key={range} viewBox="0 0 320 96" className="rise mt-2 w-full" role="img" aria-label={`Sales over the last ${range} days`}>
        <path d={`${sales.line} L313 96 L7 96Z`} fill="#5420A8" fillOpacity=".12" />
        <path d={sales.line} fill="none" stroke="#5420A8" strokeWidth="3" />
        {sales.points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill="#5420A8" />)}
      </svg>
      <div className="flex justify-between text-[11px] text-[#6B6480]">{sales.labels.map((l, i) => <span key={i}>{l}</span>)}</div>
    </section>

    <div className="grid grid-cols-2 gap-2 min-[360px]:grid-cols-4">
      {[
        { label: "Add product", icon: "Plus", color: "bg-[#5420A8]", run: () => router.push("/seller/create-listing") },
        { label: "Manage orders", icon: "Orders", color: "bg-[#0E8C96]", run: () => setTab("Orders") },
        { label: "Share store", icon: "Share", color: "bg-[#9B2FC4]", run: shareStore },
      ].map((a) => (
        <button key={a.label} type="button" onClick={a.run} className={`${box} flex flex-col items-center gap-2 border-0 px-1 py-3 text-[12px] font-bold leading-tight`}>
          <span className={`grid h-11 w-11 place-items-center rounded-2xl text-white ${a.color}`}><Icon name={a.icon} className="h-6 w-6" /></span>
          {a.label}
        </button>
      ))}
    </div>

    <section className={`${box} p-4`}>
      <div className="flex items-center justify-between">
        <h2 className="m-0 flex items-center gap-2 text-[17px] font-bold"><Icon name="Orders" /> Recent sales</h2>
        <button type="button" onClick={() => setTab("Orders")} className="min-h-[44px] border-0 bg-transparent text-[14px] font-bold text-[#5420A8]">See all</button>
      </div>
      {soldListings.length === 0 && <p className="text-center text-[14px] text-[#6B6480]">No sales yet. Share your store to reach buyers.</p>}
      {soldListings.slice().sort((a, b) => soldTime(b) - soldTime(a)).slice(0, 3).map((l) => {
        const first = l.images?.[0];
        const photo = (typeof first === "string" ? first : first?.url) || l.imageUrl || l.image;
        const title = l.title || l.name || "Untitled listing";
        return (
          <div key={l._id || l.id} className="flex items-center gap-3 py-2">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#EFE8FB] font-extrabold text-[#5420A8]">{title[0]}</span>
            )}
            <div className="min-w-0 flex-1"><strong className="block truncate text-[14px]">{title}</strong><span className="text-[12px] text-[#6B6480]">{l.category || "Other"}</span></div>
            <b className="shrink-0 text-[13px]">{money(Number(l.price || 0))}</b>
            <span className="shrink-0 rounded-lg bg-[#D5F4E6] px-2 py-1 text-[11px] font-bold text-[#08734C]">Sold</span>
          </div>
        );
      })}
    </section>
  </div>
)}

{tab === "Insights" && (
<>
                  <section className={`${box} p-4`}>
                    <h2 className="m-0 text-[17px] font-bold">Items you listed</h2>
                    <div className="relative mt-3 grid grid-cols-4 rounded-full bg-[#F2F2F2] p-1">
                      <span className="absolute inset-y-1 left-1 w-[calc(25%-2px)] rounded-full bg-white shadow transition-transform duration-500 ease-[cubic-bezier(.3,1.4,.5,1)]" style={{ transform: `translateX(${periods.indexOf(period) * 100}%)` }} />
                      {periods.map((p) => (
                        <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)}
                          className={`min-h-[40px] relative rounded-full border-0 bg-transparent text-[13px] font-bold ${period === p ? "text-[#5420A8]" : "text-[#717171]"}`}>{p}</button>
                      ))}
                    </div>
                    <div key={period} className="mt-4 flex h-32 items-end gap-1">
                      {chart.counts.map((c, i) => (
                        <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                          <span className="text-[12px] font-bold">{c || ""}</span>
                          <div className={`bar w-full rounded-t-md ${c && i === peak ? "bg-[#F2A900]" : c ? "bg-[#5420A8]" : "bg-[#E3DFEE]"}`} style={{ height: c ? `${(c / chartMax) * 75}%` : 4 }} />
                          <span className="text-[11px] text-[#6B6480]">{chart.labels[i]}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {categoryStats.length > 0 && (
                    <section className={`${box} p-4`}>
                      <h2 className="m-0 mb-3 text-[17px] font-bold">What’s on your stall</h2>
                      {categoryStats.map((c) => (
                        <div key={c.label} className="mb-3 last:mb-0">
                          <div className="mb-1 flex justify-between gap-3 text-[14px]"><span className="truncate font-bold">{c.label}</span><span className="shrink-0 text-[#6B6480]">{c.count} ({c.pct}%)</span></div>
                          <div className="h-2 rounded-full bg-[#EEEBF6]"><div className="h-full rounded-full bg-[#0E8C96]" style={{ width: `${c.pct}%` }} /></div>
                        </div>
                      ))}
                    </section>
                  )}

</>
)}

              {tab === "Messages" && (
                <section className={`${box} overflow-hidden`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEEBF6] p-4">
                    <div>
                      <h2 className="m-0 text-[17px] font-bold">Buyer messages</h2>
                      <p className="m-0 mt-1 text-[12px] text-[#6B6480]">Refreshes automatically while this dashboard is open.</p>
                    </div>
                    <button type="button" onClick={() => void enableBrowserNotifications()} className="min-h-[40px] rounded-xl border-0 bg-[#EFE8FB] px-3 text-[12px] font-bold text-[#5420A8]">
                      {browserNotificationsEnabled ? "Browser alerts on" : "Enable browser alerts"}
                    </button>
                  </div>
                  {conversations.length === 0 ? (
                    <p className="m-0 p-8 text-center text-[14px] text-[#6B6480]">Buyer conversations will appear here as soon as someone messages one of your listings.</p>
                  ) : (
                    <div className="grid md:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.4fr)]">
                      <div className="max-h-[65vh] overflow-y-auto border-b border-[#EEEBF6] md:border-b-0 md:border-r">
                        {conversations.map((item) => {
                          const id = item.conversation._id;
                          const active = selectedConversationId === id;
                          return (
                            <button key={id} type="button" onClick={() => { setSelectedConversationId(id); setUnreadMessages(0); }} className={`block w-full border-0 border-b border-[#EEEBF6] p-4 text-left ${active ? "bg-[#F3EFFF]" : "bg-white"}`}>
                              <strong className="block truncate text-[14px]">{item.listingTitle || "Your listing"}</strong>
                              <span className="mt-1 block truncate text-[13px] text-[#6B6480]">{item.lastMessage?.text || "Buyer sent an attachment"}</span>
                              <span className="mt-1 block text-[11px] text-[#8B8498]">{item.lastMessage?.createdAt ? new Date(item.lastMessage.createdAt).toLocaleString() : ""}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex min-h-[360px] flex-col">
                        {selectedConversationId ? (
                          <>
                            <div className="max-h-[48vh] flex-1 space-y-3 overflow-y-auto p-4">
                              {conversationMessages.map((message, index) => (
                                <div key={`${message.createdAt || "message"}-${index}`} className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[14px] ${message.senderType === "seller" ? "ml-auto bg-[#5420A8] text-white" : "bg-[#F2F0F7] text-[#1E1033]"}`}>
                                  <p className="m-0 whitespace-pre-wrap break-words">{message.text || "Attachment"}</p>
                                  {message.attachments?.map((attachment) => <a key={attachment} href={attachment} target="_blank" rel="noreferrer" className="mt-1 block underline">View attachment</a>)}
                                  <time className="mt-1 block text-[10px] opacity-70">{message.createdAt ? new Date(message.createdAt).toLocaleString() : ""}</time>
                                </div>
                              ))}
                              {conversationMessages.length === 0 && <p className="text-center text-[13px] text-[#6B6480]">Loading conversation…</p>}
                            </div>
                            <form className="flex gap-2 border-t border-[#EEEBF6] p-3" onSubmit={(event) => { event.preventDefault(); void sendSellerReply(); }}>
                              <input aria-label="Write a reply" value={replyText} onChange={(event) => setReplyText(event.target.value)} placeholder="Write a reply…" className={`${field} min-w-0 flex-1`} />
                              <button type="submit" disabled={sendingReply || !replyText.trim()} className={`${solid} px-4`}>{sendingReply ? "Sending…" : "Send"}</button>
                            </form>
                          </>
                        ) : <p className="m-auto p-6 text-center text-[14px] text-[#6B6480]">Choose a conversation to read and reply.</p>}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {tab === "Listings" && (
                <section>
                  <div className="mb-4 flex gap-2 overflow-x-auto py-1">
                    {Object.keys(groups).map((g) => (
                      <button key={g} type="button" aria-pressed={filter === g} onClick={() => setFilter(g)}
                        className={`min-h-[44px] shrink-0 rounded-full border-0 px-5 text-[14px] font-bold ${filter === g ? "bg-[#222] text-white" : "bg-[#F2F2F2] text-[#222]"}`}>
                        {g} {groups[g].length}
                      </button>
                    ))}
                  </div>
                  <div key={filter}>
                    {shown.length || !listings.length ? list(shown) : <p className="py-10 text-center text-[14px] text-[#717171]">No matching items. Try another word or filter.</p>}
                  </div>
                </section>
              )}

              {tab === "Orders" && (
                <section className={`${box} px-4 py-2`}>
                  <h2 className="text-[17px] font-bold">Sold items</h2>
                  {soldListings.length ? list(soldListings) : <p className="py-6 text-center text-[14px] text-[#6B6480]">No sales yet. Sold items will show here.</p>}
                </section>
              )}

              {tab === "Profile" && (
                <div className="mx-auto max-w-xl space-y-4">
                  <section className={`${box} p-4`}>
                    <div className="mb-4">
                      <h2 className="m-0 text-[17px] font-bold">Message delivery channels</h2>
                      <p className="mb-0 mt-1 text-[13px] leading-5 text-[#6B6480]">Choose how you want to receive buyer messages. You can select Telegram, WhatsApp, or both.</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition ${selectedMessageChannels.includes("telegram") ? "border-[#B9A5D8] bg-[#F7F3FC]" : "border-[#EEEBF6] bg-white"}`}>
                        <input type="checkbox" className="mt-1 h-4 w-4 accent-[#5420A8]" checked={selectedMessageChannels.includes("telegram")} onChange={(event) => setSelectedMessageChannels((current) => event.target.checked ? [...current, "telegram"] : current.filter((channel) => channel !== "telegram"))} />
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E8F3FA] text-[#3985B8] opacity-75"><Icon name="Messages" /></span>
                        <span className="min-w-0 flex-1"><strong className="block text-[14px]">Telegram</strong><span className="mt-1 block text-[12px] leading-5 text-[#6B6480]">{seller?.telegramConnected ? "Connected · Buyer alerts enabled" : "Connect your Telegram account"}</span><span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wider text-[#7B6A91]">Available</span></span>
                      </label>
                      <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition ${selectedMessageChannels.includes("whatsapp") ? "border-[#A8DCC0] bg-[#F1FBF5]" : "border-[#EEEBF6] bg-white"}`}>
                        <input type="checkbox" className="mt-1 h-4 w-4 accent-[#159653]" checked={selectedMessageChannels.includes("whatsapp")} onChange={(event) => setSelectedMessageChannels((current) => event.target.checked ? [...current, "whatsapp"] : current.filter((channel) => channel !== "whatsapp"))} />
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E5F7EC] text-[#159653]"><span className="text-xl font-bold">W</span></span>
                        <span className="min-w-0 flex-1"><strong className="block text-[14px]">WhatsApp <span className="font-normal text-[#159653]">(optional)</span></strong><span className="mt-1 block text-[12px] leading-5 text-[#6B6480]">Choose this if you want buyer alerts on WhatsApp too.</span><span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wider text-[#A07828]">Setup required</span></span>
                      </label>
                    </div>
                    {selectedMessageChannels.includes("telegram") && <div className="mt-4 rounded-2xl border border-[#E9E3F1] bg-[#FAF8FC] p-3">
                      <div className="flex items-center justify-between gap-3"><div><p className="m-0 text-[13px] font-bold text-[#3F3153]">Telegram connection</p><p className="m-0 mt-1 text-[12px] text-[#6B6480]">{seller?.telegramConnected ? "Your Telegram account is connected." : "Link your Telegram account to receive buyer alerts."}</p></div><span className="rounded-full bg-[#E8F3FA] px-2.5 py-1 text-[10px] font-bold text-[#3985B8]">Telegram</span></div>
                      <button type="button" disabled={telegramBusy || Boolean(seller?.telegramConnected)} onClick={() => void connectTelegram()} className={`mt-3 min-h-[44px] w-full rounded-xl border border-[#D7CDE5] bg-[#EEEAF3] px-4 text-[14px] font-bold text-[#655778] opacity-80 transition hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-60`}>
                        {telegramBusy ? "Opening Telegram…" : seller?.telegramConnected ? "Telegram connected ✓" : "Connect Telegram"}
                      </button>
                    </div>}
                    {selectedMessageChannels.includes("whatsapp") && <div className="mt-3 rounded-2xl border border-[#D9EFE1] bg-[#F4FBF6] p-3"><p className="m-0 text-[13px] font-bold text-[#176B3D]">WhatsApp connection</p><p className="mb-0 mt-1 text-[12px] leading-5 text-[#547563]">WhatsApp is selected as an optional channel. To activate it, Koombo needs its WhatsApp Business Platform connection and webhook configured. Your selection is not connected yet.</p></div>}
                    {selectedMessageChannels.length === 0 && <p className="mb-0 mt-3 text-[12px] text-[#8B8498]">Select at least one channel to receive external message alerts.</p>}
                    {telegramMessage && <p role="status" className="mb-0 mt-3 text-[13px] text-[#5420A8]">{telegramMessage}</p>}
                  </section>
                  <section className={`${box} overflow-hidden`}>
                    <div className="relative h-32 bg-gradient-to-br from-[#5420A8] to-[#0E8C96]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {seller?.coverUrl && <img src={seller.coverUrl} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={seller?.avatarUrl} label={name} size="h-16 w-16" />
                        <div className="min-w-0"><strong className="block truncate text-[18px]">{name}</strong><span className="text-[14px] text-[#6B6480]">{seller?.fullName}</span></div>
                      </div>
                      {seller?.bio && <p className="mb-0 text-[14px] leading-relaxed">{seller.bio}</p>}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {upload("avatar", "Change photo", "bg-[#EEEBF6] text-[#5420A8]")}
                        {upload("cover", "Change cover", "bg-[#EEEBF6] text-[#5420A8]")}
                      </div>
                    </div>
                  </section>

                  {editing ? (
                    <section className={`${box} space-y-3 p-4`}>
                      {([["fullName", "Your name"], ["businessName", "Shop name"], ["phone", "Phone number"], ["location", "Location"]] as const).map(([key, label]) => (
                        <label key={key} className="block text-[14px] font-bold">{label}
                          <input type={key === "phone" ? "tel" : "text"} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={`${field} mt-1`} />
                        </label>
                      ))}
                      <label className="block text-[14px] font-bold">About your shop
                        <textarea rows={3} maxLength={240} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className={`${field} mt-1`} />
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {formCategories.map((c) => (
                          <button key={c} type="button" aria-label={`Remove ${c}`} onClick={() => setFormCategories(formCategories.filter((x) => x !== c))} className="min-h-[40px] rounded-full border-0 bg-[#FFF0C2] px-4 text-[14px] font-bold">{c} ×</button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input aria-label="New category" placeholder="Add a category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCategory(); } }} className={`${field} min-w-0 flex-1`} />
                        <button type="button" onClick={addCategory} className={solid}>Add</button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <button type="button" disabled={saving} onClick={() => setEditing(false)} className={`${box} min-h-[48px] text-[15px] font-bold`}>Cancel</button>
                        <button type="button" disabled={saving} onClick={saveProfile} className={solid}>{saving ? "Saving…" : "Save changes"}</button>
                      </div>
                    </section>
                  ) : (
                    <>
                      <dl className={`${box} m-0 px-4`}>
                        {[["Email", seller?.email], ["Phone", seller?.phone], ["Location", seller?.location], ["Status", seller?.status], ["Categories", seller?.categories?.join(", ")]].map(([label, value]) => (
                          <div key={label} className="border-b border-[#EEEBF6] py-3 last:border-0">
                            <dt className="text-[13px] text-[#6B6480]">{label}</dt>
                            <dd className="m-0 break-words text-[15px] font-bold">{value || "Not set"}</dd>
                          </div>
                        ))}
                      </dl>
                      <button type="button" onClick={startEditing} className={`${solid} w-full`}>Edit profile</button>
                      <button type="button" onClick={signOut} className="min-h-[48px] w-full rounded-xl border-0 bg-[#FDE3E8] text-[15px] font-bold text-[#A91D3D]">Sign out</button>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {shareOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[#160B25]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setShareOpen(false); }}>
            <section role="dialog" aria-modal="true" aria-labelledby="share-store-title" className="rise w-full max-w-md rounded-t-[28px] border border-[#EEE8F7] bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[28px]">
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#E5DDED] sm:hidden" />
              <div className="flex items-start justify-between gap-4">
                <div><p className="m-0 text-[11px] font-extrabold uppercase tracking-[.16em] text-[#8A7A9D]">Spread the word</p><h2 id="share-store-title" className="mb-1 mt-1 text-xl font-extrabold">Share your store</h2><p className="m-0 text-sm text-[#6B6480]">Choose where you’d like to share your Koombo store.</p></div>
                <button type="button" onClick={() => setShareOpen(false)} aria-label="Close share options" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-0 bg-[#F4F1F8] text-xl text-[#51445F]">×</button>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-2">
                {shareTargets.map((target) => (
                  <button key={target.name} type="button" onClick={() => { if (!target.href) { void copyStoreLink(); return; } window.open(target.href, "_blank", "noopener,noreferrer"); setShareOpen(false); }} className="flex min-h-[62px] items-center gap-3 rounded-2xl border border-[#EEEAF3] bg-white px-3 text-left hover:border-[#D9C9EF] hover:bg-[#FBF9FE]">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg font-extrabold text-white ${target.className}`}>{target.icon}</span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-extrabold text-[#261638]">{target.name}</span><span className="block text-xs text-[#81758D]">{target.detail}</span></span>
                    <span className="text-lg text-[#9A8BA8]">›</span>
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => void copyStoreLink()} className="mt-3 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border-0 bg-[#5420A8] text-sm font-extrabold text-white shadow-lg shadow-[#5420A8]/20"><Icon name="Share" className="h-4 w-4" /> Copy store link</button>
            </section>
          </div>
        )}

        <nav aria-label="Mobile seller navigation" className="fixed inset-x-0 bottom-0 z-40 mx-auto grid max-w-xl grid-cols-4 gap-1 rounded-t-3xl border border-b-0 border-[#EEEBF6] bg-white/95 px-3 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(36,19,63,.12)] backdrop-blur-xl lg:hidden">
          {([ ["Home", "Home", "Home"], ["Listings", "Products", "Listings"], ["Orders", "Orders", "Orders"], ["Insights", "Insights", "Insights"] ] as const).map(([key, label, icon]) => {
            const active = tab === key;
            return (
              <button key={key} type="button" onClick={() => setTab(key)} aria-current={active ? "page" : undefined}
                className={`group flex h-[70px] min-w-0 flex-col items-center justify-center gap-1 border-0 bg-transparent p-0 text-[11px] font-extrabold ${active ? "text-[#5420A8]" : "text-[#6B6480] [@media(hover:hover)]:hover:text-[#5420A8]"}`}>
                <span className={`grid h-8 w-full max-w-[52px] place-items-center rounded-full transition-all duration-300 ease-[cubic-bezier(.3,1.6,.5,1)] ${active ? "bg-[#EFE8FB]" : "[@media(hover:hover)]:group-hover:-translate-y-1 [@media(hover:hover)]:group-hover:bg-[#F6F2FD]"}`}>
                  <Icon name={icon} active={active} className={`h-6 w-6 transition-transform duration-300 ${active ? "scale-110" : "[@media(hover:hover)]:group-hover:scale-110"}`} />
                </span>
                {label}
                <span className={`h-[3px] rounded-full bg-[#5420A8] transition-all duration-300 ${active ? "w-6" : "w-0 [@media(hover:hover)]:group-hover:w-3"}`} />
              </button>
            );
          })}
        </nav>
        </div>
      </div>
    </main>
  );
}