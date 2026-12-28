"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  UserPlus,
} from "lucide-react";
import { SITE_BRAND } from "@/data/site";
import { extractUser, portalFetchJson } from "./helpers";
import type { AuthMode, PortalLocale, PortalUser } from "./types";

const showDemoCredentials =
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
  process.env.NODE_ENV !== "production";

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

  const inputClass =
    "w-full border border-[#27221A]/25 bg-transparent px-3.5 py-3 text-sm text-[#27221A] placeholder:text-[#27221A]/40 focus:border-[#27221A] focus:outline-none transition-colors";

  return (
    <div className="bg-[#FCF6EC] text-[#27221A] py-12 md:py-20">
      <div
        className={`section-container ${
          showDemoCredentials ? "max-w-6xl" : "max-w-xl"
        }`}
      >
        <div
          className={
            showDemoCredentials
              ? "grid lg:grid-cols-12 border border-[#27221A]/20"
              : "border border-[#27221A]/20"
          }
        >
          {/* Left Auth Form Panel */}
          <div
            className={`${
              showDemoCredentials ? "lg:col-span-7 " : ""
            }bg-[#FCF6EC] p-6 sm:p-10 space-y-7`}
          >
            <div className="space-y-3">
              <div className="w-[180px] border-t border-[#27221A] pt-2">
                <span className="ontor-eyebrow text-[#27221A]">
                  {SITE_BRAND.shortName} · {isEn ? "CLIENT PORTAL" : "ক্লায়েন্ট পোর্টাল"}
                </span>
              </div>
              <h1 className="ontor-h2 text-[#27221A]">
                {isEn ? "My Events" : "আমার ইভেন্ট"}
              </h1>
              <p className="ontor-p-sm text-[#27221A]/70 max-w-lg">
                {isEn
                  ? "Track enquiries, approve itemised BDT quotations, verify advance payments, and coordinate guest RSVPs."
                  : "অনুসন্ধান, বিডিটি কোটেশন অনুমোদন, অগ্রিম পেমেন্ট ও অতিথি আরএসভিপি পরিচালনা করুন।"}
              </p>
            </div>

            {/* Sharp Segmented Tabs */}
            <div className="grid grid-cols-2 border border-[#27221A]/25">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError(null);
                  setAuthFieldErrors([]);
                }}
                className={`py-3 ontor-h5 transition-colors cursor-pointer ${
                  authMode === "login"
                    ? "bg-[#27221A] text-[#FCF6EC]"
                    : "bg-transparent text-[#27221A]/70 hover:bg-[#F3EDE2]"
                }`}
              >
                {isEn ? "SIGN IN" : "সাইন ইন"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setAuthError(null);
                  setAuthFieldErrors([]);
                }}
                className={`py-3 ontor-h5 border-l border-[#27221A]/25 transition-colors cursor-pointer ${
                  authMode === "register"
                    ? "bg-[#27221A] text-[#FCF6EC]"
                    : "bg-transparent text-[#27221A]/70 hover:bg-[#F3EDE2]"
                }`}
              >
                {isEn ? "CREATE ACCOUNT" : "নতুন অ্যাকাউন্ট"}
              </button>
            </div>

            {authError && (
              <div className="border border-rose-700/40 bg-rose-50 p-4 text-xs text-rose-900 space-y-1">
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
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn ? "EMAIL ADDRESS" : "ইমেইল ঠিকানা"}
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="client@ontorevents.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block ontor-h6 text-[#27221A]/75">
                      {isEn ? "PASSWORD" : "পাসওয়ার্ড"}
                    </label>
                    <Link
                      href="/my/reset-password"
                      className="ontor-h6 text-[#D2942D] hover:text-[#27221A] transition-colors"
                    >
                      {isEn ? "FORGOT PASSWORD?" : "পাসওয়ার্ড ভুলে গেছেন?"}
                    </Link>
                  </div>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="ontor-rect-btn ontor-rect-btn--solid-dark w-full disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {authSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    {isEn ? "SIGN IN TO MY PORTAL" : "পোর্টালে সাইন ইন করুন"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn ? "FULL NAME *" : "পূর্ণ নাম *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder={
                      isEn ? "e.g. Nusrat Jahan" : "যেমন: নুসরাত জাহান"
                    }
                    className={inputClass}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                      {isEn ? "EMAIL ADDRESS *" : "ইমেইল *"}
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                      {isEn ? "BANGLADESH PHONE" : "মোবাইল নম্বর"}
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+8801712345678"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn
                      ? "PASSWORD (MIN 8 CHARACTERS) *"
                      : "পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর) *"}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="ontor-rect-btn ontor-rect-btn--solid-dark w-full disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {authSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UserPlus className="h-4 w-4" />
                    )}
                    {isEn ? "CREATE CLIENT ACCOUNT" : "ক্লায়েন্ট অ্যাকাউন্ট তৈরি করুন"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            <div className="flex items-center justify-between border-t border-[#27221A]/15 pt-5 ontor-h6 text-[#27221A]/70">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 hover:text-[#D2942D] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {isEn ? "BACK TO WEBSITE" : "ওয়েবসাইটে ফিরুন"}
              </Link>
              <Link
                href="/admin"
                className="text-[#27221A] hover:text-[#D2942D] transition-colors"
              >
                {isEn ? "STAFF CONSOLE →" : "স্টাফ কনসোল →"}
              </Link>
            </div>
          </div>

          {/* Right Editorial Espresso & Demo Panel */}
          {showDemoCredentials && (
            <div className="lg:col-span-5 bg-[#27221A] text-[#FCF6EC] flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#27221A]/20">
              <div className="relative h-44 w-full overflow-hidden">
                <img
                  src="/ontor-events/hero-dhaka-wedding.jpg"
                  alt="Dhaka wedding reception arranged by Ontor Event Management"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#27221A] via-[#27221A]/35 to-transparent" />
                <div className="absolute bottom-4 left-6 right-6 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center border border-[#D2942D]/50 text-[#D2942D]">
                    <KeyRound className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="ontor-h5 text-[#FCF6EC]">
                      {isEn ? "INTERACTIVE DEMO ACCOUNTS" : "ডেমো অ্যাকাউন্ট প্রিভিউ"}
                    </h2>
                    <p className="text-[11px] text-[#FCF6EC]/70">
                      {isEn
                        ? "One-click fill to test the booking workflow"
                        : "এক ক্লিকেই সম্পূর্ণ পোর্টাল যাচাই করুন"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-5 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  {/* Client Demo */}
                  <div className="border border-[#FCF6EC]/20 bg-[#FCF6EC]/[0.04] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="ontor-h6 text-[#D2942D]">
                        {isEn ? "CLIENT DEMO" : "ক্লায়েন্ট ডেমো"}
                      </span>
                      <span className="border border-[#FCF6EC]/25 px-2 py-0.5 ontor-h6 text-[#FCF6EC]/85">
                        CLIENT
                      </span>
                    </div>
                    <div className="text-xs font-mono text-[#FCF6EC]/85 space-y-0.5">
                      <p>Email: client@ontorevents.com</p>
                      <p>Pass: OntorClient123!</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        fillDemo("client@ontorevents.com", "OntorClient123!")
                      }
                      className="w-full bg-[#D2942D] px-3 py-2.5 ontor-h6 text-[#27221A] hover:bg-[#FCF6EC] transition-colors cursor-pointer"
                    >
                      {isEn
                        ? "FILL CLIENT DEMO CREDENTIALS"
                        : "ক্লায়েন্ট ডেমো তথ্য পূরণ করুন"}
                    </button>
                  </div>

                  {/* Admin Demo */}
                  <div className="border border-[#FCF6EC]/20 bg-[#FCF6EC]/[0.04] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="ontor-h6 text-[#D2942D]">
                        {isEn ? "OPERATIONS ADMIN DEMO" : "অ্যাডমিন ডেমো"}
                      </span>
                      <span className="border border-[#D2942D]/50 px-2 py-0.5 ontor-h6 text-[#D2942D]">
                        ADMIN
                      </span>
                    </div>
                    <div className="text-xs font-mono text-[#FCF6EC]/85 space-y-0.5">
                      <p>Email: admin@ontorevents.com</p>
                      <p>Pass: OntorAdmin123!</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        fillDemo("admin@ontorevents.com", "OntorAdmin123!")
                      }
                      className="w-full border border-[#FCF6EC]/35 px-3 py-2.5 ontor-h6 text-[#FCF6EC] hover:bg-[#FCF6EC] hover:text-[#27221A] transition-colors cursor-pointer"
                    >
                      {isEn
                        ? "FILL ADMIN DEMO CREDENTIALS"
                        : "অ্যাডমিন ডেমো তথ্য পূরণ করুন"}
                    </button>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-[#FCF6EC]/75 border-t border-[#FCF6EC]/15 pt-5">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D2942D] mt-0.5" />
                    <span>
                      {isEn
                        ? "Review itemised BDT quotations and approve to generate a booking code."
                        : "বিস্তারিত বিডিটি কোটেশন দেখুন ও অনুমোদন করে বুকিং তৈরি করুন।"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D2942D] mt-0.5" />
                    <span>
                      {isEn
                        ? "Pay via bKash/Nagad/SSLCommerz or submit Banani office receipt proof."
                        : "বিকাশ/নগদ/এসএসএলকমার্জ অথবা বনানী অফিসের রসিদের তথ্য জমা দিন।"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D2942D] mt-0.5" />
                    <span>
                      {isEn
                        ? "Track guest RSVPs, CSV imports, table assignments, and coordinator messages."
                        : "অতিথিদের আরএসভিপি, সিএসভি ইমপোর্ট, টেবিল নম্বর ও বার্তা পরিচালনা করুন।"}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
