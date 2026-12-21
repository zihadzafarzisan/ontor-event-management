"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Sparkles } from "lucide-react";
import { SITE_BRAND } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";

export default function PortalAuthPage() {
  const { locale } = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(true);
  };

  return (
    <div className="py-16 md:py-24 bg-ivory">
      <div className="section-container max-w-md">
        <div className="rounded-2xl border border-card-border bg-white p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-navy text-gold">
              <Sparkles className="h-6 w-6" />
            </span>
            <h1 className="text-2xl font-bold text-navy">
              {locale === "en" ? "My Events Portal" : "আমার ইভেন্ট পোর্টাল"}
            </h1>
            <p className="text-xs text-navy/70">
              {SITE_BRAND.name} ·{" "}
              {locale === "en"
                ? "Quotations, menus, RSVPs & vendor applications"
                : "কোটেশন, মেনু, অতিথি তালিকা ও ভেন্ডর পোর্টাল"}
            </p>
          </div>

          {notice && (
            <div className="rounded-lg bg-notice-bg border border-gold/40 p-3 text-xs text-notice-text">
              {locale === "en"
                ? "Authentication backend is not connected yet. Wire up Auth (e.g. NextAuth, Clerk, or Supabase) to enable client portal sign-in."
                : "অথেনটিকেশন ব্যাকএন্ড এখনো যুক্ত করা হয়নি।"}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                {locale === "en" ? "Email" : "ইমেইল"}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-card-border px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                {locale === "en" ? "Password" : "পাসওয়ার্ড"}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-card-border px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
              />
            </div>

            <button type="submit" className="btn-gold w-full py-2.5 text-sm">
              <Lock className="h-4 w-4" />
              {locale === "en" ? "Sign in" : "সাইন ইন করুন"}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-navy/70 border-t border-card-border pt-4">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-teal">
              <ArrowLeft className="h-3.5 w-3.5" />
              {locale === "en" ? "Back to website" : "ওয়েবসাইটে ফিরুন"}
            </Link>
            <button
              type="button"
              onClick={() => setNotice(true)}
              className="font-semibold text-teal hover:underline cursor-pointer"
            >
              {locale === "en" ? "Create an account" : "নতুন অ্যাকাউন্ট"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
