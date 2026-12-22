"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { SITE_BRAND } from "@/data/site";
import { extractUser, portalFetchJson } from "./helpers";
import type { AuthMode, PortalLocale, PortalUser } from "./types";

interface PortalAuthGateProps {
  locale: PortalLocale;
  onAuthenticated: (user: PortalUser | null) => Promise<void>;
}

export function PortalAuthGate({
  locale,
  onAuthenticated,
}: PortalAuthGateProps) {
  const isEn = locale === "en";

  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authFieldErrors, setAuthFieldErrors] = useState<string[]>([]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError(null);
    setAuthFieldErrors([]);
    try {
      const res = await portalFetchJson("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      if (!res.ok) {
        setAuthError(
          res.error?.message ||
            (isEn ? "Invalid email or password." : "ইমেইল বা পাসওয়ার্ড সঠিক নয়।")
        );
        if (res.error?.details?.length) {
          setAuthFieldErrors(res.error.details.map((d) => d.message));
        }
        return;
      }
      await onAuthenticated(extractUser(res.data));
    } catch {
      setAuthError(
        isEn
          ? "Unable to reach authentication server."
          : "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।"
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError(null);
    setAuthFieldErrors([]);
    try {
      const res = await portalFetchJson("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: regName.trim(),
          email: regEmail.trim(),
          phone: regPhone.trim() || undefined,
          password: regPassword,
          preferredLocale: locale,
        }),
      });
      if (!res.ok) {
        setAuthError(
          res.error?.message ||
            (isEn
              ? "Could not create account. Please check your details."
              : "অ্যাকাউন্ট তৈরি করা যায়নি। আপনার তথ্য যাচাই করুন।")
        );
        if (res.error?.details?.length) {
          setAuthFieldErrors(res.error.details.map((d) => d.message));
        }
        return;
      }
      await onAuthenticated(extractUser(res.data));
    } catch {
      setAuthError(
        isEn
          ? "Network error while creating account."
          : "অ্যাকাউন্ট তৈরির সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const fillDemo = (email: string, password: string) => {
    setAuthMode("login");
    setLoginEmail(email);
    setLoginPassword(password);
    setAuthError(null);
    setAuthFieldErrors([]);
  };

  return (
    <div className="bg-ivory py-12 md:py-20">
      <div className="section-container max-w-5xl">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Auth Form Card */}
          <div className="lg:col-span-7 rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-gold shadow-sm">
                <Sparkles className="h-6 w-6" />
              </span>
              <div>
                <h1 className="text-2xl font-bold text-navy">
                  {isEn ? "My Events Portal" : "আমার ইভেন্ট পোর্টাল"}
                </h1>
                <p className="text-xs text-navy/70">
                  {SITE_BRAND.name} ·{" "}
                  {isEn
                    ? "Track enquiries, approve BDT quotations & manage guest RSVPs"
                    : "অনুসন্ধান, বিডিটি কোটেশন অনুমোদন ও অতিথি আরএসভিপি পরিচালনা"}
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 rounded-xl bg-ivory p-1 border border-card-border">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError(null);
                  setAuthFieldErrors([]);
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition cursor-pointer ${
                  authMode === "login"
                    ? "bg-navy text-white shadow-sm"
                    : "text-navy/70 hover:text-navy"
                }`}
              >
                {isEn ? "Sign In" : "সাইন ইন"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setAuthError(null);
                  setAuthFieldErrors([]);
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition cursor-pointer ${
                  authMode === "register"
                    ? "bg-navy text-white shadow-sm"
                    : "text-navy/70 hover:text-navy"
                }`}
              >
                {isEn ? "Create Account" : "নতুন অ্যাকাউন্ট"}
              </button>
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 space-y-1">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{authError}</span>
                </div>
                {authFieldErrors.length > 0 && (
                  <ul className="list-disc pl-5 space-y-0.5">
                    {authFieldErrors.map((msg, i) => (
                      <li key={i}>{msg}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {authMode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    {isEn ? "Email Address" : "ইমেইল ঠিকানা"}
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="client@ontorevents.com"
                    className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    {isEn ? "Password" : "পাসওয়ার্ড"}
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="btn-gold w-full py-3 text-sm disabled:opacity-60"
                >
                  {authSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  {isEn ? "Sign In to My Portal" : "পোর্টালে সাইন ইন করুন"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    {isEn ? "Full Name" : "পূর্ণ নাম"} *
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder={
                      isEn ? "e.g. Nusrat Jahan" : "যেমন: নুসরাত জাহান"
                    }
                    className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      {isEn ? "Email Address" : "ইমেইল"} *
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      {isEn ? "Bangladesh Phone" : "মোবাইল নম্বর"}
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+8801712345678"
                      className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    {isEn
                      ? "Password (min 8 characters)"
                      : "পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)"}{" "}
                    *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="btn-gold w-full py-3 text-sm disabled:opacity-60"
                >
                  {authSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  {isEn ? "Create Client Account" : "ক্লায়েন্ট অ্যাকাউন্ট তৈরি করুন"}
                </button>
              </form>
            )}

            <div className="flex items-center justify-between border-t border-card-border pt-4 text-xs text-navy/70">
              <Link
                href="/"
                className="inline-flex items-center gap-1 hover:text-teal"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {isEn ? "Back to website" : "ওয়েবসাইটে ফিরুন"}
              </Link>
              <Link
                href="/admin"
                className="font-semibold text-teal hover:underline"
              >
                {isEn ? "Staff Console →" : "স্টাফ কনসোল →"}
              </Link>
            </div>
          </div>

          {/* Demo Preview & Quick-Fill Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-navy p-6 text-white shadow-xl space-y-5 border border-navy-light">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/20 text-gold">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-white">
                    {isEn
                      ? "Interactive Demo Accounts"
                      : "ডেমো অ্যাকাউন্ট প্রিভিউ"}
                  </h2>
                  <p className="text-xs text-white/70">
                    {isEn
                      ? "One-click fill to test the complete booking workflow"
                      : "এক ক্লিকেই সম্পূর্ণ পোর্টাল যাচাই করুন"}
                  </p>
                </div>
              </div>

              {/* Client Demo */}
              <div className="rounded-xl bg-white/10 p-4 space-y-2.5 border border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                    {isEn ? "Client Demo" : "ক্লায়েন্ট ডেমো"}
                  </span>
                  <span className="rounded-full bg-teal/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                    CLIENT
                  </span>
                </div>
                <div className="text-xs font-mono text-white/90 space-y-0.5">
                  <p>Email: client@ontorevents.com</p>
                  <p>Pass: OntorClient123!</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    fillDemo("client@ontorevents.com", "OntorClient123!")
                  }
                  className="w-full rounded-lg bg-gold px-3 py-2 text-xs font-semibold text-navy hover:bg-[#c8a45f] transition cursor-pointer"
                >
                  {isEn
                    ? "Fill Client Demo Credentials"
                    : "ক্লায়েন্ট ডেমো তথ্য পূরণ করুন"}
                </button>
              </div>

              {/* Admin Demo */}
              <div className="rounded-xl bg-white/10 p-4 space-y-2.5 border border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                    {isEn ? "Operations Admin Demo" : "অ্যাডমিন ডেমো"}
                  </span>
                  <span className="rounded-full bg-gold/20 border border-gold/40 px-2 py-0.5 text-[10px] font-semibold text-gold">
                    ADMIN
                  </span>
                </div>
                <div className="text-xs font-mono text-white/90 space-y-0.5">
                  <p>Email: admin@ontorevents.com</p>
                  <p>Pass: OntorAdmin123!</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    fillDemo("admin@ontorevents.com", "OntorAdmin123!")
                  }
                  className="w-full rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer"
                >
                  {isEn
                    ? "Fill Admin Demo Credentials"
                    : "অ্যাডমিন ডেমো তথ্য পূরণ করুন"}
                </button>
              </div>

              <ul className="space-y-2 text-xs text-white/80 pt-1">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                  <span>
                    {isEn
                      ? "Review itemised BDT quotations and approve to generate a booking code."
                      : "বিস্তারিত বিডিটি কোটেশন দেখুন ও অনুমোদন করে বুকিং তৈরি করুন।"}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                  <span>
                    {isEn
                      ? "Upload bank transfer or Banani office receipt proof for advance verification."
                      : "ব্যাংক ট্রান্সফার বা বনানী অফিসের রসিদের তথ্য জমা দিন।"}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                  <span>
                    {isEn
                      ? "Track guest RSVPs, table numbers, and dietary notes in one roster."
                      : "অতিথিদের আরএসভিপি, টেবিল নম্বর ও খাবারের নোট পরিচালনা করুন।"}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
