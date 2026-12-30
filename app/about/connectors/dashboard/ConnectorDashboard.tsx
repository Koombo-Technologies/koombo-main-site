"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getApiBaseUrl } from "../../../../lib/auth-config";

type Connector = {
  _id?: string;
  id?: string;
  fullName?: string;
  email?: string;
  referralCode?: string;
  status?: string;
  mobileMoneyNumber?: string;
  mobileMoneyNetwork?: string;
  minimumWithdrawalAmount?: number;
};
type SellerRow = {
  id: string;
  businessName?: string;
  ownerName?: string;
  joinedAt?: string;
  totalSales: number;
  totalEarningsForConnector: number;
  status: string;
  isLinkVisitor?: boolean;
};
type Stats = {
  totalEarnings?: number;
  pending?: number;
  availableBalance?: number;
  minimumWithdrawalAmount?: number;
  sellersRecruited?: number;
  activeSellers?: number;
  linkClicks?: number;
  totalNetworkSales?: number;
  totalReferrals?: number;
};
type Analytics = {
  referralsInRange?: number;
  rangeDays?: number;
  referralsByDate?: { date: string; count: number }[];
  recentActivity?: { id: string; type: string; name: string; status?: string; createdAt?: string }[];
};
type Tab = "Home" | "Links" | "Sellers" | "Earnings" | "Profile" | "Withdraw";
type Range = "7d" | "30d" | "90d";

const NAV: { id: Tab; label: string; icon: string }[] = [
  { id: "Home", label: "Home", icon: "M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10M9.5 19.5v-6h5v6" },
  { id: "Links", label: "Links", icon: "M10 13.5 13.5 10M7.5 16.5l-1 1a3.54 3.54 0 0 1-5-5l4-4a3.54 3.54 0 0 1 5 0m6-3 1-1a3.54 3.54 0 0 1 5 5l-4 4a3.54 3.54 0 0 1-5 0" },
  { id: "Sellers", label: "Sellers", icon: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 9a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm13 11v-2a4 4 0 0 0-3-3.87M16 1.13a4 4 0 0 1 0 7.75" },
  { id: "Earnings", label: "Earnings", icon: "M3 3v18h18M7 16l4-4 3 2 5-7" },
  { id: "Profile", label: "Profile", icon: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8" },
  { id: "Withdraw", label: "Withdraw", icon: "M12 2v20M17 7H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6" },
];
const ranges: Range[] = ["7d", "30d", "90d"];
const money = (value: number) =>
  `GH₵ ${Number(value || 0).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const initials = (value?: string) =>
  value?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "CN";

function Icon({ path }: { path: string }) {
  return (
    <svg className="kcd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export default function ConnectorDashboard() {
  const router = useRouter();
  const search = useSearchParams();
  const [tab, setTab] = useState<Tab>("Home");
  const [connectorId, setConnectorId] = useState("");
  const [connector, setConnector] = useState<Connector | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [sellers, setSellers] = useState<SellerRow[]>([]);
  const [range, setRange] = useState<Range>("7d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  const apiBase = getApiBaseUrl();
  const token = () => typeof window !== "undefined" ? localStorage.getItem("connector_token") || "" : "";
  const inviteLink = useMemo(() => {
    if (!connector?.referralCode || typeof window === "undefined") return "";
    return `${window.location.origin}/seller/setup?ref=${encodeURIComponent(connector.referralCode)}`;
  }, [connector?.referralCode]);

  const loadDashboardData = useCallback(async (id: string, authToken: string, selectedRange: Range) => {
    const headers = { Authorization: `Bearer ${authToken}`, Accept: "application/json" };
    const [statsResponse, sellersResponse, analyticsResponse, ledgerResponse, payoutResponse] = await Promise.all([
      fetch(`${apiBase}/api/connectors/${encodeURIComponent(id)}/stats`, { headers, credentials: "include", cache: "no-store" }),
      fetch(`${apiBase}/api/connectors/${encodeURIComponent(id)}/recruited-sellers`, { headers, credentials: "include", cache: "no-store" }),
      fetch(`${apiBase}/api/connectors/${encodeURIComponent(id)}/analytics?range=${selectedRange}`, { headers, credentials: "include", cache: "no-store" }),
      fetch(`${apiBase}/api/connectors/${encodeURIComponent(id)}/ledger-summary`, { headers, credentials: "include", cache: "no-store" }),
      fetch(`${apiBase}/api/connectors/${encodeURIComponent(id)}/payout-settings`, { headers, credentials: "include", cache: "no-store" }),
    ]);
    const [statsJson, sellersJson, analyticsJson, ledgerJson, payoutJson] = await Promise.all([
      statsResponse.json().catch(() => null), sellersResponse.json().catch(() => null),
      analyticsResponse.json().catch(() => null), ledgerResponse.json().catch(() => null),
      payoutResponse.json().catch(() => null),
    ]);
    if (statsJson?.success) setStats(statsJson.stats || null);
    if (sellersJson?.success) setSellers(Array.isArray(sellersJson.sellers) ? sellersJson.sellers : []);
    if (analyticsJson?.success) setAnalytics(analyticsJson.data || null);
    if (ledgerJson?.success) setStats((current) => ({ ...(current || {}), ...(ledgerJson.summary || {}) }));
    if (payoutJson?.success) setConnector((current) => current ? ({
      ...current,
      mobileMoneyNumber: payoutJson.payoutSettings?.mobileMoneyNumber || current.mobileMoneyNumber || "",
      mobileMoneyNetwork: payoutJson.payoutSettings?.mobileMoneyNetwork || current.mobileMoneyNetwork || "",
      minimumWithdrawalAmount: Number(payoutJson.minimumWithdrawalAmount || current.minimumWithdrawalAmount || 0),
    }) : current);
  }, [apiBase]);

  useEffect(() => {
    const requestedTab = search.get("tab");
    if (requestedTab) {
      const normalized = requestedTab[0].toUpperCase() + requestedTab.slice(1).toLowerCase();
      if (["Home", "Links", "Sellers", "Earnings", "Profile", "Withdraw"].includes(normalized)) setTab(normalized as Tab);
    }
  }, [search]);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const authToken = token();
      if (!authToken) { router.replace("/about/connectors/signin"); return; }
      try {
        const response = await fetch(`${apiBase}/api/connectors/auth/me`, {
          credentials: "include", headers: { Authorization: `Bearer ${authToken}` }, cache: "no-store",
        });
        const data = await response.json().catch(() => null);
        const profile = data?.connector || data?.profile || data?.user;
        if (!response.ok || !profile || (profile.status && profile.status !== "active")) {
          ["koombo_connector_session", "connector_token", "connector_id", "koombo_connector_referral_link"].forEach((key) => localStorage.removeItem(key));
          router.replace("/about/connectors/signin");
          return;
        }
        const id = String(profile.id || profile._id || search.get("connector") || localStorage.getItem("connector_id") || "");
        if (!id) throw new Error("Your connector account could not be identified. Please sign in again.");
        if (!active) return;
        localStorage.setItem("connector_id", id);
        localStorage.setItem("koombo_connector_session", JSON.stringify({ name: profile.fullName || "", email: profile.email || "", connectorId: id }));
        setConnector(profile);
        setConnectorId(id);
        setLoading(false);
      } catch (cause) {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Unable to load your connector dashboard.");
        setLoading(false);
      }
    };
    void restoreSession();
    return () => { active = false; };
  }, [apiBase, router, search]);

  useEffect(() => {
    if (!connectorId) return;
    let active = true;
    setLoading(true);
    setError("");
    loadDashboardData(connectorId, token(), range)
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load connector data."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [connectorId, range, loadDashboardData]);

  const changeTab = (next: Tab) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "Home") url.searchParams.delete("tab");
    else url.searchParams.set("tab", next);
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  };

  const copyInviteLink = async () => {
    if (!inviteLink) { setNotice("Your invite link is not available yet."); return; }
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setNotice("Invite link copied. Share it with a seller.");
      window.setTimeout(() => setCopied(false), 2000);
      window.setTimeout(() => setNotice(""), 3500);
    } catch {
      setNotice("Could not copy the invite link. Please copy it from the Links section.");
    }
  };

  const shareInvite = async () => {
    if (!inviteLink) { setNotice("Your invite link is not available yet."); return; }
    try {
      if (navigator.share) await navigator.share({
        title: "Join Koombo as a seller",
        text: "Use my invite link to start selling on Koombo.",
        url: inviteLink,
      });
      else await copyInviteLink();
    } catch (cause) {
      if ((cause as DOMException)?.name !== "AbortError") await copyInviteLink();
    }
  };

  const submitWithdrawal = async () => {
    const amount = Number(withdrawalAmount);
    const currentToken = token();
    const minimum = Number(stats?.minimumWithdrawalAmount || connector?.minimumWithdrawalAmount || 0);
    if (!Number.isFinite(amount) || amount <= 0) { setNotice("Enter a valid withdrawal amount."); return; }
    if (amount < minimum) { setNotice(`The minimum withdrawal is ${money(minimum)}.`); return; }
    if (amount > Number(stats?.availableBalance || 0)) { setNotice("The withdrawal amount exceeds your available balance."); return; }
    setWithdrawing(true);
    setNotice("");
    try {
      const response = await fetch(`${apiBase}/api/connectors/${encodeURIComponent(connectorId)}/withdrawals/request`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify({ amount, mobileMoneyNumber: connector?.mobileMoneyNumber || "", mobileMoneyNetwork: connector?.mobileMoneyNetwork || "" }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success) throw new Error(data?.error || "Withdrawal request failed.");
      setNotice("Withdrawal requested successfully.");
      await loadDashboardData(connectorId, currentToken, range);
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "Withdrawal request failed.");
    } finally { setWithdrawing(false); }
  };

  const signOut = async () => {
    const currentToken = token();
    try {
      await fetch(`${apiBase}/api/connectors/auth/logout`, {
        method: "POST", credentials: "include",
        headers: currentToken ? { Authorization: `Bearer ${currentToken}` } : undefined,
      });
    } catch { /* Clear the local session even if the optional logout endpoint is unavailable. */ }
    ["koombo_connector_session", "connector_token", "connector_id", "koombo_connector_referral_link"].forEach((key) => localStorage.removeItem(key));
    router.replace("/about/connectors/signin");
  };

  const referralPoints = analytics?.referralsByDate || [];
  const maxReferrals = Math.max(1, ...referralPoints.map((point) => point.count));
  const totalEarnings = Number(stats?.totalEarnings || 0);
  const availableBalance = Number(stats?.availableBalance || 0);
  const totalReferrals = Number(stats?.totalReferrals ?? sellers.filter((seller) => !seller.isLinkVisitor).length);
  const name = connector?.fullName?.trim() || "Koombo Connector";
  const firstName = name.split(/\s+/)[0];

  if (loading) return <main className="kcd"><DashboardStyles /><div className="kcd-loading" aria-label="Loading dashboard"><div className="kcd-skeleton" /><div className="kcd-skeleton" /><div className="kcd-skeleton" /></div></main>;
  if (error || !connector) return <main className="kcd"><DashboardStyles /><section className="kcd-error"><b>Unable to load your dashboard</b><p>{error || "Connector account not found."}</p><button onClick={() => window.location.reload()}>Try again</button></section></main>;

  return (
    <main className="kcd">
      <DashboardStyles />
      <aside className="kcd-sidebar">
        <div className="kcd-brand"><img src="/logo.png" alt="Koombo" /><div><strong>Koombo</strong><small>CONNECTOR</small></div></div>
        <nav aria-label="Connector dashboard navigation">
          {NAV.map((item) => <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => changeTab(item.id)}><Icon path={item.icon} /><span>{item.label}</span></button>)}
        </nav>
        <button className="kcd-signout" onClick={() => void signOut()}>Sign out</button>
      </aside>

      <section className="kcd-shell">
        <header className="kcd-header">
          <div><p>{tab === "Home" ? "Good morning," : "KOOMBO CONNECTOR"}</p><h1>{tab === "Home" ? firstName : tab}</h1></div>
          <div className="kcd-header-actions">
            <button className="kcd-notification" aria-label="Notifications" onClick={() => setNotice("You're all caught up!")}><Icon path="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /><i /></button>
            <button className="kcd-avatar" aria-label="Profile" onClick={() => changeTab("Profile")}>{initials(name)}</button>
          </div>
        </header>

        {notice && <div className="kcd-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}

        {tab === "Home" && <div className="kcd-content">
          <section className="kcd-balance">
            <div className="kcd-balance-top"><div><span>Available balance</span><strong>{money(availableBalance)}</strong></div><button onClick={() => changeTab("Withdraw")}>Withdraw</button></div>
            <div className="kcd-balance-bottom"><div><span>Total earnings</span><b>{money(totalEarnings)}</b></div><div className="kcd-live"><i /> Live</div></div>
          </section>
          <section className="kcd-quick"><div className="kcd-heading"><h2>Quick actions</h2></div><div className="kcd-actions">
            <button onClick={() => changeTab("Links")}><span className="lavender"><Icon path="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></span><b>Invite sellers</b></button>
            <button onClick={() => void shareInvite()}><span className="peach"><Icon path="M8 11l8-4M8 13l8 4M5 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" /></span><b>Share invite</b></button>
            <button onClick={() => void copyInviteLink()}><span className="mint"><Icon path="M10 13.5 13.5 10M7.5 16.5l-1 1a3.54 3.54 0 0 1-5-5l4-4a3.54 3.54 0 0 1 5 0m6-3 1-1a3.54 3.54 0 0 1 5 5l-4 4a3.54 3.54 0 0 1-5 0" /></span><b>{copied ? "Copied" : "Copy link"}</b></button>
          </div></section>
          <section className="kcd-earnings"><div className="kcd-heading"><h2>Referral activity</h2><div className="kcd-period">{ranges.map((value) => <button key={value} className={range === value ? "active" : ""} onClick={() => setRange(value)}>{value === "7d" ? "Week" : value === "30d" ? "Month" : "90 days"}</button>)}</div></div>
            <div className="kcd-chart-card"><div className="kcd-summary"><div><span>Referrals in this period</span><strong>{analytics?.referralsInRange || 0}</strong></div><b>{referralPoints.length ? "Live" : "No referrals yet"}</b></div>
              <div className="kcd-chart">{referralPoints.map((point, index) => <div className="kcd-bar-wrap" key={`${point.date}-${index}`}><div className={`kcd-bar ${index === referralPoints.length - 1 ? "current" : ""}`} style={{ height: `${Math.max(4, (point.count / maxReferrals) * 100)}%` }} /><span>{new Date(`${point.date}T00:00:00`).toLocaleDateString("en-GH", { weekday: "narrow" })}</span></div>)}</div>
            </div>
          </section>
          <section className="kcd-stats"><div><span>Invitations</span><strong>{stats?.totalReferrals ?? totalReferrals}</strong><small>{stats?.linkClicks || 0} link clicks</small></div><div><span>Active sellers</span><strong>{stats?.activeSellers || 0}</strong><small>{stats?.sellersRecruited || 0} recruited</small></div><div><span>Network sales</span><strong>{money(stats?.totalNetworkSales || 0)}</strong><small>Sold item value</small></div></section>
          <section className="kcd-recent"><div className="kcd-heading"><h2>Recent sellers</h2><button onClick={() => changeTab("Sellers")}>View all</button></div><SellerList sellers={sellers.slice(0, 5)} /></section>
        </div>}

        {tab === "Links" && <section className="kcd-section"><span className="kcd-kicker">KOOMBO CONNECTOR</span><h2>Your referral link</h2><p className="kcd-lead">Share your personal invitation link with sellers.</p><div className="kcd-link-card"><b>Seller invite link</b><p>{inviteLink || "Your invite link is not available yet."}</p><div><button onClick={() => void copyInviteLink()} disabled={!inviteLink}>{copied ? "Copied" : "Copy link"}</button><button className="secondary" onClick={() => void shareInvite()} disabled={!inviteLink}>Share</button></div></div><div className="kcd-stats compact"><div><span>Link clicks</span><strong>{stats?.linkClicks || 0}</strong></div><div><span>Referrals</span><strong>{stats?.totalReferrals ?? totalReferrals}</strong></div></div></section>}

        {tab === "Sellers" && <section className="kcd-section"><span className="kcd-kicker">KOOMBO CONNECTOR</span><h2>Sellers</h2><p className="kcd-lead">People growing with you.</p><SellerList sellers={sellers} /></section>}

        {tab === "Earnings" && <section className="kcd-section"><span className="kcd-kicker">KOOMBO CONNECTOR</span><h2>Earnings</h2><p className="kcd-lead">Your confirmed account balance and referral activity.</p><div className="kcd-earnings-panel"><div><span>Available balance</span><strong>{money(availableBalance)}</strong></div><div><span>Total earnings</span><strong>{money(totalEarnings)}</strong></div><div><span>Pending</span><strong>{money(Number(stats?.pending || 0))}</strong></div><button onClick={() => changeTab("Withdraw")}>Withdraw</button></div></section>}

        {tab === "Profile" && <section className="kcd-section"><span className="kcd-kicker">KOOMBO CONNECTOR</span><h2>Profile</h2><p className="kcd-lead">Your connector account information.</p><div className="kcd-profile-card"><div className="kcd-profile-avatar">{initials(name)}</div><dl><div><dt>Name</dt><dd>{name}</dd></div><div><dt>Email</dt><dd>{connector.email || "—"}</dd></div><div><dt>Referral code</dt><dd>{connector.referralCode || "—"}</dd></div><div><dt>Mobile money</dt><dd>{[connector.mobileMoneyNetwork, connector.mobileMoneyNumber].filter(Boolean).join(" · ") || "Not set"}</dd></div></dl></div></section>}

        {tab === "Withdraw" && <section className="kcd-section"><span className="kcd-kicker">KOOMBO CONNECTOR</span><h2>Withdraw</h2><p className="kcd-lead">Request a payout to your saved mobile-money account.</p><div className="kcd-withdraw-card"><div className="kcd-withdraw-balance"><span>Available balance</span><strong>{money(availableBalance)}</strong><small>Minimum withdrawal: {money(Number(stats?.minimumWithdrawalAmount || connector.minimumWithdrawalAmount || 0))}</small></div><label>Amount<input inputMode="decimal" type="number" min="0" value={withdrawalAmount} onChange={(event) => setWithdrawalAmount(event.target.value)} placeholder="Enter amount in GH₵" /></label><p className="kcd-payout">{connector.mobileMoneyNetwork || "Mobile money"}{connector.mobileMoneyNumber ? ` · ${connector.mobileMoneyNumber}` : " · Add payout details in your account setup"}</p><button onClick={() => void submitWithdrawal()} disabled={withdrawing || !connector.mobileMoneyNumber}>{withdrawing ? "Submitting…" : "Request withdrawal"}</button>{!connector.mobileMoneyNumber && <small className="kcd-help">A mobile-money payout number is required before requesting a withdrawal.</small>}</div></section>}

        <nav className="kcd-bottom-nav" aria-label="Main navigation">
          {NAV.map((item) => <button key={item.id} className={tab === item.id ? "active" : ""} aria-current={tab === item.id ? "page" : undefined} onClick={() => changeTab(item.id)}><Icon path={item.icon} /><span>{item.label}</span></button>)}
        </nav>
      </section>
    </main>
  );
}

function SellerList({ sellers }: { sellers: SellerRow[] }) {
  if (!sellers.length) return <div className="kcd-empty">No sellers or link visitors yet.</div>;
  return <div className="kcd-seller-list">{sellers.map((seller) => <article key={seller.id}><div className={`kcd-seller-avatar ${seller.status.toLowerCase() === "active" ? "green" : ""}`}>{seller.ownerName?.charAt(0) || "S"}</div><div className="kcd-seller-info"><strong>{seller.businessName || seller.ownerName || "Seller"}</strong><span>{seller.ownerName || "Seller"} · {seller.status}{seller.isLinkVisitor ? " · Invite link visitor" : ""}</span></div><b>{money(seller.totalEarningsForConnector || 0)}</b></article>)}</div>;
}

function DashboardStyles() {
  return <style>{`
    .kcd {
      --violet:#5420A8; --violet-dark:#35106f; --lavender:#ede5ff;
      --porcelain:#f8f6f1; --ink:#1d1727; --muted:#777080; --line:#e9e4ed;
      width:100%; min-height:100vh; min-height:100dvh; overflow-x:clip;
      background:#f5f3ee; color:var(--ink);
      font-family:var(--font-jakarta),Arial,sans-serif!important;
      font-size:14px; line-height:1.5; letter-spacing:normal;
      -webkit-text-size-adjust:100%;
    }
    .kcd,.kcd *{box-sizing:border-box;font-family:var(--font-jakarta),Arial,sans-serif!important;letter-spacing:normal!important}
    .kcd button{font-size:14px;line-height:1.25;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
    .kcd button:focus-visible{outline:3px solid #a98add;outline-offset:3px}
    .kcd h1,.kcd h2,.kcd p{margin:0}
    .kcd h1,.kcd h2,.kcd strong{font-family:var(--font-jakarta),Arial,sans-serif!important}
    .kcd-icon{display:block;width:21px;height:21px;flex:none}
    .kcd-sidebar{display:none}
    .kcd-shell{width:100%;min-width:0;min-height:100vh;min-height:100dvh;padding-bottom:calc(100px + env(safe-area-inset-bottom))}
    .kcd-header{
      position:sticky;top:0;z-index:25;height:76px;display:flex;align-items:center;justify-content:space-between;
      gap:12px;padding:10px 16px;background:rgba(245,243,238,.9);
      border-bottom:1px solid rgba(233,228,237,.7);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)
    }
    .kcd-header>div:first-child{min-width:0}
    .kcd-header p{color:var(--muted);font-size:12px}
    .kcd-header h1{font-size:clamp(20px,5vw,25px);line-height:1.2;overflow-wrap:anywhere}
    .kcd-header-actions{display:flex;gap:8px;align-items:center;flex:none}
    .kcd-notification,.kcd-avatar{position:relative;width:42px;height:42px;border:0;border-radius:14px;background:white;color:var(--ink);display:grid;place-items:center}
    .kcd-notification i{position:absolute;right:8px;top:8px;width:7px;height:7px;border:2px solid white;border-radius:50%;background:#ea6a72}
    .kcd-avatar{border-radius:50%;background:#dcc9aa;color:#5d4931;font-weight:800}
    .kcd-content{width:100%;max-width:760px;min-width:0;margin:0 auto;padding:14px 14px 24px}
    .kcd-balance{min-height:168px;position:relative;overflow:hidden;border-radius:22px;padding:20px;color:white;background:linear-gradient(135deg,#5420A8,#682bc0);box-shadow:0 16px 32px rgba(84,32,168,.16)}
    .kcd-balance:after{content:"";position:absolute;width:180px;height:180px;border:1px solid #ffffff20;border-radius:50%;right:-70px;top:-95px;pointer-events:none}
    .kcd-balance-top{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
    .kcd-balance-top div,.kcd-balance-bottom div:first-child{display:flex;flex-direction:column;min-width:0}
    .kcd-balance-top span,.kcd-balance-bottom span{font-size:12px;opacity:.8}
    .kcd-balance-top strong{margin-top:5px;font-size:clamp(23px,6vw,30px);line-height:1.15;overflow-wrap:anywhere}
    .kcd-balance-top button{flex:none;min-height:36px;border:1px solid #ffffff55;border-radius:10px;padding:0 12px;background:#ffffff1a;color:white;font-weight:700}
    .kcd-balance-bottom{position:absolute;left:20px;right:20px;bottom:17px;display:flex;justify-content:space-between;align-items:flex-end;gap:12px}
    .kcd-balance-bottom b{margin-top:3px;font-size:14px}
    .kcd-live{font-size:12px;white-space:nowrap}.kcd-live i{display:inline-block;width:7px;height:7px;margin-right:5px;border-radius:50%;background:#9df0c0}
    .kcd-quick,.kcd-earnings,.kcd-recent{min-width:0;margin-top:22px}
    .kcd-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
    .kcd-heading h2{font-size:17px;line-height:1.3}
    .kcd-heading>button{border:0;background:transparent;color:var(--violet);font-weight:800}
    .kcd-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;min-width:0}
    .kcd-actions button{min-width:0;min-height:88px;border:1px solid #eeeaf0;border-radius:16px;background:white;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:7px;padding:9px 4px;color:var(--ink)}
    .kcd-actions button>span{width:34px;height:34px;border-radius:11px;display:grid;place-items:center}
    .kcd-actions .lavender{background:#eee5fc;color:#5420a8}.kcd-actions .peach{background:#fff0e5;color:#bf6845}.kcd-actions .mint{background:#e2f5ed;color:#27835e}
    .kcd-actions b{font-size:clamp(9px,2.6vw,11px);white-space:nowrap}
    .kcd-period{display:flex;flex:none;gap:2px;padding:3px;border-radius:20px;background:#eeeaf0}
    .kcd-period button{border:0;border-radius:18px;padding:6px 8px;background:transparent;color:#777080;font-size:10px;font-weight:700;white-space:nowrap}
    .kcd-period button.active{background:white;color:var(--violet);box-shadow:0 2px 6px #24133f12}
    .kcd-chart-card,.kcd-stats>div,.kcd-link-card,.kcd-profile-card,.kcd-withdraw-card,.kcd-earnings-panel{border:1px solid #eeeaf0;border-radius:18px;background:white;box-shadow:0 6px 24px #0000000b}
    .kcd-chart-card{min-width:0;padding:15px}
    .kcd-summary{display:flex;justify-content:space-between;align-items:center;gap:10px}
    .kcd-summary div{min-width:0;display:flex;flex-direction:column}
    .kcd-summary span,.kcd-stats span,.kcd-earnings-panel span{font-size:12px;color:var(--muted)}
    .kcd-summary strong{font-size:23px;line-height:1.25}
    .kcd-summary>b{font-size:11px;color:#25855a;text-align:right}
    .kcd-chart{height:100px;min-width:0;margin-top:12px;display:flex;align-items:flex-end;gap:6px;overflow:hidden}
    .kcd-bar-wrap{height:100%;flex:1 1 0;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px}
    .kcd-bar{width:100%;max-width:26px;min-height:4px;border-radius:6px 6px 2px 2px;background:#ddd2ef;animation:kcdGrow .5s ease both}
    .kcd-bar.current{background:var(--violet)}.kcd-bar-wrap span{font-size:9px;color:var(--muted)}
    @keyframes kcdGrow{from{transform:scaleY(0);transform-origin:bottom}}
    .kcd-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:16px}
    .kcd-stats>div{min-width:0;padding:12px 9px;display:flex;flex-direction:column}
    .kcd-stats strong{margin-top:4px;font-size:clamp(13px,3.8vw,16px);line-height:1.25;overflow-wrap:anywhere}
    .kcd-stats small{margin-top:4px;color:var(--muted);font-size:10px;overflow-wrap:anywhere}
    .kcd-stats.compact{max-width:520px}
    .kcd-recent .kcd-seller-list article{min-height:68px}
    .kcd-seller-list{display:flex;flex-direction:column;gap:8px;min-width:0}
    .kcd-seller-list article{min-width:0;min-height:64px;display:flex;align-items:center;gap:10px;padding:10px 11px;border:1px solid #eeeaf0;border-radius:15px;background:white}
    .kcd-seller-avatar,.kcd-profile-avatar{width:38px;height:38px;flex:none;border-radius:50%;display:grid;place-items:center;background:#f5e1e4;color:#a54755;font-weight:800}
    .kcd-seller-avatar.green{background:#e1f3e8;color:#298256}
    .kcd-seller-info{min-width:0;flex:1;display:flex;flex-direction:column}
    .kcd-seller-info strong,.kcd-seller-info span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .kcd-seller-info strong{font-size:13px}.kcd-seller-info span{color:var(--muted);font-size:11px}
    .kcd-seller-list article>b{flex:none;max-width:38%;font-size:11px;white-space:normal;text-align:right;overflow-wrap:anywhere}
    .kcd-empty{padding:24px;text-align:center;border-radius:16px;background:white;color:var(--muted)}
    .kcd-section{width:100%;max-width:760px;min-width:0;margin:0 auto;padding:24px 14px}
    .kcd-kicker{color:var(--violet);font-size:10px;font-weight:800;letter-spacing:.16em!important}
    .kcd-section h2{margin-top:9px;font-size:clamp(23px,6vw,28px);line-height:1.2;overflow-wrap:anywhere}
    .kcd-lead{margin-top:7px!important;color:var(--muted);font-size:14px}
    .kcd-link-card{min-width:0;margin-top:20px;padding:16px}
    .kcd-link-card>p{margin:8px 0 16px!important;overflow-wrap:anywhere;word-break:break-word;color:var(--muted);font-size:13px}
    .kcd-link-card>div{display:flex;flex-wrap:wrap;gap:9px}
    .kcd-link-card button,.kcd-earnings-panel button,.kcd-withdraw-card>button,.kcd-error button{min-height:42px;border:0;border-radius:12px;padding:0 17px;background:var(--violet);color:white;font-weight:800}
    .kcd-link-card button.secondary{border:1px solid var(--line);background:white;color:var(--violet)}
    .kcd-link-card button:disabled,.kcd-withdraw-card>button:disabled{opacity:.55;cursor:not-allowed}
    .kcd-section>.kcd-seller-list,.kcd-section>.kcd-empty{margin-top:18px}
    .kcd-earnings-panel{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:20px;padding:16px}
    .kcd-earnings-panel>div{min-width:0;display:flex;flex-direction:column}
    .kcd-earnings-panel strong{font-size:clamp(17px,4vw,20px);overflow-wrap:anywhere}
    .kcd-earnings-panel button{grid-column:1/-1}
    .kcd-profile-card{display:flex;align-items:flex-start;gap:13px;margin-top:20px;padding:15px}
    .kcd-profile-avatar{width:48px;height:48px;flex:none;background:#dcc9aa;color:#5d4931}
    .kcd-profile-card dl{flex:1;min-width:0;margin:0}
    .kcd-profile-card dl>div{min-width:0;padding:0 0 11px;margin:0 0 11px;border-bottom:1px solid var(--line)}
    .kcd-profile-card dl>div:last-child{padding:0;margin:0;border:0}
    .kcd-profile-card dt{color:var(--muted);font-size:11px}
    .kcd-profile-card dd{margin:2px 0 0;overflow-wrap:anywhere;word-break:break-word;font-weight:700}
    .kcd-withdraw-card{width:100%;max-width:540px;margin-top:20px;padding:16px}
    .kcd-withdraw-balance{display:flex;flex-direction:column;margin-bottom:20px}
    .kcd-withdraw-balance span,.kcd-withdraw-card label,.kcd-payout{font-size:13px;color:var(--muted)}
    .kcd-withdraw-balance strong{font-size:clamp(24px,6vw,29px);color:var(--ink);overflow-wrap:anywhere}
    .kcd-withdraw-balance small,.kcd-help{font-size:11px;color:var(--muted)}
    .kcd-withdraw-card label{display:flex;flex-direction:column;gap:7px;font-weight:700;color:var(--ink)}
    .kcd-withdraw-card input{height:48px;width:100%;min-width:0;border:1px solid #ddd7e4;border-radius:12px;padding:0 13px;background:white;color:var(--ink);font-size:16px}
    .kcd-payout{margin:12px 0;overflow-wrap:anywhere}
    .kcd-withdraw-card>button{width:100%}.kcd-help{display:block;margin-top:10px}
    .kcd-notice{position:sticky;top:76px;z-index:22;display:flex;justify-content:space-between;gap:12px;max-width:720px;margin:0 auto 8px;padding:11px 15px;border-radius:13px;background:#eee5fc;color:#35106f;font-size:13px;font-weight:700}
    .kcd-notice button{flex:none;border:0;background:transparent;color:inherit;font-size:19px}
    .kcd-error{width:calc(100% - 28px);max-width:520px;margin:50px auto;padding:22px;border-radius:18px;background:white;box-shadow:0 8px 30px #00000010}
    .kcd-error p{margin:8px 0 18px!important;color:var(--muted);overflow-wrap:anywhere}
    .kcd-loading{width:100%;max-width:760px;margin:20px auto;padding:0 14px}
    .kcd-skeleton{height:130px;margin-bottom:14px;border-radius:20px;background:linear-gradient(100deg,#eee 40%,#f8f8f8 50%,#eee 60%) 0 0/200% 100%;animation:kcdShine 1.2s linear infinite}
    @keyframes kcdShine{to{background-position:-200% 0}}
    .kcd-bottom-nav{
      position:fixed;z-index:40;left:8px;right:8px;bottom:calc(7px + env(safe-area-inset-bottom));
      width:auto;max-width:620px;margin:0 auto;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;
      padding:6px;border:1px solid rgba(233,228,237,.9);border-radius:22px;
      background:rgba(255,255,255,.91);box-shadow:0 8px 34px rgba(36,19,63,.16);
      backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px)
    }
    .kcd-bottom-nav button{
      min-width:0;min-height:55px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
      border:0;border-radius:14px;background:transparent;color:var(--muted);padding:5px 1px
    }
    .kcd-bottom-nav button .kcd-icon{width:19px;height:19px}
    .kcd-bottom-nav button.active{background:#f1eafb;color:var(--violet)}
    .kcd-bottom-nav button span{max-width:100%;font-size:clamp(8px,2.35vw,10px);font-weight:750;line-height:1.1;white-space:nowrap}
    @media(max-width:360px){
      .kcd-bottom-nav{left:5px;right:5px;gap:1px;padding:5px;border-radius:18px}
      .kcd-bottom-nav button{min-height:52px;border-radius:12px}
      .kcd-bottom-nav button .kcd-icon{width:18px;height:18px}
      .kcd-bottom-nav button span{font-size:8px}
      .kcd-content{padding-left:11px;padding-right:11px}
      .kcd-balance{padding:17px}
      .kcd-balance-bottom{left:17px;right:17px}
      .kcd-period button{padding:6px}
    }
    @media(min-width:600px) and (max-width:899px){
      .kcd-content,.kcd-section{max-width:760px;padding-left:24px;padding-right:24px}
      .kcd-header{padding-left:24px;padding-right:24px}
      .kcd-actions{display:flex;gap:12px}
      .kcd-actions button{min-width:145px;flex:1;flex-direction:row;justify-content:flex-start;padding:0 13px}
      .kcd-actions b{font-size:11px}
      .kcd-stats{gap:12px}
      .kcd-bottom-nav{bottom:calc(12px + env(safe-area-inset-bottom))}
    }
    @media(min-width:900px){
      .kcd{display:flex;overflow:visible}
      .kcd-sidebar{position:fixed;inset:0 auto 0 0;z-index:30;width:224px;display:flex;flex-direction:column;padding:24px 16px;border-right:1px solid #eeeaf0;background:white}
      .kcd-brand{display:flex;align-items:center;gap:9px;padding:0 8px}
      .kcd-brand img{width:38px;height:38px;object-fit:contain}
      .kcd-brand div{display:flex;flex-direction:column}
      .kcd-brand strong{font-size:16px}
      .kcd-brand small{color:var(--violet);font-size:8px;font-weight:800;letter-spacing:.18em!important}
      .kcd-sidebar nav{display:flex;flex-direction:column;gap:5px;margin-top:42px}
      .kcd-sidebar nav button{height:48px;display:flex;align-items:center;gap:11px;padding:0 12px;border:0;border-radius:12px;background:transparent;color:var(--muted);text-align:left;font-weight:700}
      .kcd-sidebar nav button.active{background:#eee7fa;color:var(--violet)}
      .kcd-signout{margin-top:auto;padding:12px;border:0;background:transparent;color:#9b3f55;text-align:left;font-weight:700}
      .kcd-shell{width:calc(100% - 224px);min-height:100vh;margin-left:224px;padding:0 0 30px}
      .kcd-header{height:88px;max-width:1120px;margin:auto;padding:18px 30px}
      .kcd-content{max-width:1120px;padding:22px 30px 30px}
      .kcd-balance{min-height:190px;padding:24px}
      .kcd-balance-top strong{font-size:34px}
      .kcd-actions{display:grid;grid-template-columns:repeat(3,minmax(0,190px));gap:12px;overflow:visible}
      .kcd-actions button{height:82px;min-width:0;flex-direction:row;justify-content:flex-start;padding:0 14px}
      .kcd-actions b{font-size:11px}
      .kcd-earnings{min-width:0}
      .kcd-chart-card{min-height:220px;padding:20px}
      .kcd-chart{height:135px}
      .kcd-stats>div{min-height:100px;padding:16px}
      .kcd-stats strong{font-size:16px}
      .kcd-bottom-nav{display:none}
      .kcd-section{max-width:1120px;padding:38px 30px}
      .kcd-notice{top:88px}
      .kcd-profile-card{max-width:650px}
    }
    @media(min-width:1200px){
      .kcd-content{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(280px,.65fr);gap:20px}
      .kcd-balance,.kcd-quick,.kcd-recent{grid-column:1/-1}
      .kcd-earnings{grid-column:1}
      .kcd-stats{grid-column:2;grid-template-columns:1fr;align-self:end;margin-top:24px}
      .kcd-stats>div{min-height:88px}
      .kcd-actions{grid-template-columns:repeat(3,minmax(0,200px))}
    }
    @media(prefers-reduced-motion:reduce){.kcd *{animation:none!important;scroll-behavior:auto!important}}
  `}</style>;
}
