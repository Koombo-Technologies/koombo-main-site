"use client";

import { useEffect, useState, ReactNode } from "react";
import GoogleButton, { decodeGoogleCredential } from "../GoogleButton";
import { getSellerAppUrl } from "../../../lib/seller-app-url";
import { getApiBaseUrl, GOOGLE_CLIENT_ID } from "../../../lib/auth-config";
import SiteHeader from "../SiteHeader";

const API_BASE_URL = getApiBaseUrl();

const DRAFT_KEY = "koombo_seller_signup_draft_v2";
const CATEGORIES = ["Fashion", "Electronics", "Phones & Accessories", "Food", "Books", "Beauty", "Home & Furniture", "Services", "Sports", "Other"];
const LOCATIONS = ["Sunyani", "Kumasi", "Accra", "Takoradi", "Cape Coast", "Tamale", "Other"];
const STEPS = [
  { title: "Let's name your shop.", sub: "Pick the username and shop name buyers will see." },
  { title: "How can we reach you?", sub: "For account security and seller updates only." },
  { title: "Where do you sell?", sub: "Choose your town and tap everything you sell." },
  { title: "Get buyer messages on Telegram.", sub: "Optional. You can do this later from your dashboard." },
  { title: "Last step: create your account.", sub: "Sign up with Google, or use your email and a password." },
];
const TOTAL_STEPS = STEPS.length;

const inputClass = "h-12 w-full rounded-2xl border-2 border-[#E4DFF0] bg-white px-4 text-base font-semibold text-[#12161C] outline-none focus:border-[#5B21B6] focus:ring-4 focus:ring-[#5B21B6]/10";
const isValidEmail = (v: string) => /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/.test(v.trim());

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-extrabold">{label}</span>
      {children}
    </label>
  );
}

export default function TelegramListPage() {
  const [subStep, setSubStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [method, setMethod] = useState<"google" | "email">(GOOGLE_CLIENT_ID ? "google" : "email");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [googleCredential, setGoogleCredential] = useState("");
  const [form, setForm] = useState({ fullName: "", businessName: "", phone: "", email: "", password: "", location: "", categories: [] as string[], sellerType: "individual" });
  const [draftRestored, setDraftRestored] = useState(false);

  // Restore the draft (never the password)
  useEffect(() => {
    try {
      const draft = JSON.parse(window.localStorage.getItem(DRAFT_KEY) || "null");
      if (draft?.formData) setForm((f) => ({ ...f, ...draft.formData, password: "" }));
      if (Number.isInteger(draft?.subStep) && draft.subStep >= 1 && draft.subStep <= TOTAL_STEPS) setSubStep(draft.subStep);
    } catch {}
    setDraftRestored(true);
  }, []);

  useEffect(() => {
    if (!draftRestored) return;
    try {
      const { password: _password, ...formData } = form;
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ formData, subStep }));
    } catch {}
  }, [draftRestored, form, subStep]);

  // Referral tracking
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("ref") || params.get("referredByCode");
      if (!code) return;
      window.localStorage.setItem("koombo_referral_code", code);
      let visitorId = window.localStorage.getItem("koombo_referral_visitor");
      if (!visitorId) {
        visitorId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
        window.localStorage.setItem("koombo_referral_visitor", visitorId);
      }
      fetch(`${API_BASE_URL}/api/connectors/referral/${encodeURIComponent(code)}/click`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId }),
        keepalive: true,
      }).catch(() => undefined);
    } catch {}
  }, []);

  const update = (field: string, value: string) => { setForm((f) => ({ ...f, [field]: value })); setError(""); };
  const toggleCategory = (c: string) => {
    setForm((f) => ({ ...f, categories: f.categories.includes(c) ? f.categories.filter((i) => i !== c) : [...f.categories, c] }));
    setError("");
  };

  // Returns an error message for the current step, or "" if it is fine
  const stepError = () => {
    if (subStep === 1 && (form.fullName.trim().length < 2 || form.businessName.trim().length < 2)) return "Enter your name and shop name.";
    if (subStep === 2 && (form.phone.trim().length < 7 || !isValidEmail(form.email))) return "Enter a valid phone number and email.";
    if (subStep === 3 && (!form.location || form.categories.length === 0)) return "Choose a town and at least one category.";
    if (subStep === 5) {
      if (method === "google") return googleCredential ? "" : "Connect your Google account to continue.";
      if (form.fullName.trim().length < 2 || !isValidEmail(form.email)) return "Enter your name and a valid email.";
      if (form.password.length < 8) return "Your password must be at least 8 characters.";
      if (form.password !== confirmPassword) return "Your passwords do not match.";
    }
    return "";
  };

  const createAccount = async () => {
    let email = form.email.trim().toLowerCase();
    if (method === "google") {
      const profile = decodeGoogleCredential(googleCredential);
      if (!profile?.emailVerified || !profile.email) return setError("Select a Google account with a verified email.");
      email = profile.email.trim().toLowerCase();
    }
    if (form.fullName.trim().length < 2 || form.businessName.trim().length < 2 || form.phone.trim().length < 7 || !form.location || !form.categories.length) {
      return setError("Please go back and complete all seller details.");
    }
    setIsSubmitting(true);
    setError("");
    try {
      const details = {
        ...form,
        fullName: form.fullName.trim(),
        businessName: form.businessName.trim(),
        phone: form.phone.trim(),
        email,
        password: method === "email" ? form.password : undefined,
        status: "pending",
        telegramConnected: false,
        sendWelcomeEmail: true,
        referredByCode: new URLSearchParams(window.location.search).get("ref") || new URLSearchParams(window.location.search).get("referredByCode") || window.localStorage.getItem("koombo_referral_code") || undefined,
        referralVisitorId: window.localStorage.getItem("koombo_referral_visitor") || undefined,
      };
      let res = await fetch(`${API_BASE_URL}/api/sellers/${method === "google" ? "auth/google" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(method === "google" ? { credential: googleCredential, ...details } : details),
      });
      let data = await res.json().catch(() => null);
      // If the email account already exists, valid credentials should sign the seller in
      // rather than blocking them with a duplicate-registration message.
      if (res.status === 409 && method === "email") {
        res = await fetch(`${API_BASE_URL}/api/sellers/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password: form.password }),
        });
        data = await res.json().catch(() => null);
      } else if (res.status === 409 && method === "google") {
        res = await fetch(`${API_BASE_URL}/api/sellers/auth/google`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential: googleCredential, ...details }),
        });
        data = await res.json().catch(() => null);
      }
      if (!res.ok) throw new Error(data?.message || data?.error || `Could not create seller account (HTTP ${res.status}).`);
      const id = data?.sellerId || data?.seller?.id || data?.seller?._id || data?._id || data?.id;
      if (!id || !data?.token) throw new Error("The account was created, but sign-in could not start.");
      const token = String(data.token);
      window.localStorage.setItem("seller_id", String(id));
      window.localStorage.setItem("sellerId", String(id));
      window.localStorage.setItem("seller_token", token);
      window.localStorage.setItem("token", token);
      ["connectorId", "connector_id", DRAFT_KEY].forEach((k) => window.localStorage.removeItem(k));
      window.location.replace(getSellerAppUrl(`/sellers/${encodeURIComponent(String(id))}#seller_token=${encodeURIComponent(token)}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create seller account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const next = () => {
    const message = stepError();
    if (message) return setError(message);
    setError("");
    if (subStep < TOTAL_STEPS) setSubStep(subStep + 1);
    else void createAccount();
  };
  const back = () => { setSubStep((s) => Math.max(1, s - 1)); setError(""); };

  const step = STEPS[subStep - 1];

  return (
    <div className="min-h-dvh bg-[#F4F8F9] text-[#12161C]">
      <SiteHeader ctaLabel="Become a Vendor" />
      <main className="mx-auto max-w-xl px-4 pb-10 pt-24">
        <p className="text-sm font-bold text-[#5B21B6]">Step {subStep} of {TOTAL_STEPS}</p>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{step.title}</h1>
        <p className="mt-2 text-slate-600">{step.sub}</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E4DFF0]">
          <div className="h-full bg-[#5B21B6] transition-[width]" style={{ width: `${(subStep / TOTAL_STEPS) * 100}%` }} />
        </div>

        <div className="mt-4 rounded-2xl bg-[#4C1D95] p-4 text-white">
          <p className="truncate text-lg font-extrabold">{form.businessName || "Your shop name"}</p>
          <p className="truncate text-sm text-white/70">{[form.fullName || "username", form.location].filter(Boolean).join(", ")}</p>
        </div>

        {/* A form so the Enter key moves to the next step */}
        <form noValidate onSubmit={(e) => { e.preventDefault(); if (!isSubmitting) next(); }} className="mt-4 space-y-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
          {subStep === 1 && (
            <>
              <Field label="Your name"><input autoComplete="name" className={inputClass} placeholder="e.g. Ama Mensah" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} /></Field>
              <Field label="Shop name"><input autoComplete="organization" className={inputClass} placeholder="e.g. Ama's Fashion" value={form.businessName} onChange={(e) => update("businessName", e.target.value)} /></Field>
            </>
          )}

          {subStep === 2 && (
            <>
              <Field label="Phone number"><input type="tel" autoComplete="tel" className={inputClass} placeholder="024 000 0000" value={form.phone} onChange={(e) => update("phone", e.target.value)} /></Field>
              <Field label="Email address"><input type="email" autoComplete="email" className={inputClass} placeholder="you@example.com" value={form.email} onChange={(e) => update("email", e.target.value)} /></Field>
            </>
          )}

          {subStep === 3 && (
            <>
              <Field label="Town or city">
                <select className={inputClass} value={form.location} onChange={(e) => update("location", e.target.value)}>
                  <option value="">Choose location</option>
                  {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
                </select>
              </Field>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button key={c} type="button" onClick={() => toggleCategory(c)} aria-pressed={form.categories.includes(c)}
                    className={`min-h-11 rounded-full border-2 px-4 text-sm font-bold ${form.categories.includes(c) ? "border-[#5B21B6] bg-[#F3EFFF] text-[#4C1D95]" : "border-[#E4DFF0] text-slate-700"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </>
          )}

          {subStep === 4 && <p className="text-slate-700">Connect Telegram later from your seller dashboard. You can continue now.</p>}

          {subStep === 5 && (
            <>
              {GOOGLE_CLIENT_ID && (
                <button type="button" className="text-sm font-bold text-[#5B21B6] underline" onClick={() => { setMethod(method === "google" ? "email" : "google"); setGoogleCredential(""); setError(""); }}>
                  {method === "google" ? "Use email instead" : "Use Google instead"}
                </button>
              )}
              {method === "google" ? (
                <div className="space-y-3">
                  <div className="flex justify-center">
                    <GoogleButton onCredential={(c) => { setGoogleCredential(c); setError(""); }} />
                  </div>
                  {googleCredential && decodeGoogleCredential(googleCredential)?.emailVerified && (
                    <p role="status" className="flex items-center justify-center gap-2 text-sm font-semibold text-emerald-700">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white" aria-hidden="true">✓</span>
                      Google account verified
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <Field label="Your name"><input autoComplete="name" className={inputClass} placeholder="Your full name" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} /></Field>
                  <Field label="Email address"><input type="email" autoComplete="email" className={inputClass} placeholder="you@example.com" value={form.email} onChange={(e) => update("email", e.target.value)} /></Field>
                  <Field label="Password (at least 8 characters)"><input type={showPassword ? "text" : "password"} autoComplete="new-password" className={inputClass} placeholder="At least 8 characters" value={form.password} onChange={(e) => update("password", e.target.value)} /></Field>
                  <Field label="Confirm password"><input type={showPassword ? "text" : "password"} autoComplete="new-password" className={inputClass} placeholder="Re-enter your password" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setError(""); }} /></Field>
                  <button type="button" className="text-sm font-bold text-slate-600" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? "Hide password" : "Show password"}
                  </button>
                </>
              )}
            </>
          )}

          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}

          <div className="flex gap-3">
            {subStep > 1 && (
              <button type="button" onClick={back} disabled={isSubmitting} className="h-12 rounded-xl border-2 border-[#E4DFF0] px-6 font-bold text-slate-700 disabled:opacity-50">
                Back
              </button>
            )}
            <button type="submit" disabled={isSubmitting} className="h-12 flex-1 rounded-xl bg-[#5B21B6] font-bold text-white hover:bg-[#4C1D95] disabled:opacity-60">
              {isSubmitting ? "Creating account…" : subStep === TOTAL_STEPS ? "Create account" : "Next"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}