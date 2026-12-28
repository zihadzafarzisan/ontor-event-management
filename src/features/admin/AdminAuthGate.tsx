"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Loader2,
  Lock,
  ShieldAlert,
} from "lucide-react";
import type { ApiErrorPayload, StaffUser } from "./types";
import { extractStaffUser, isStaffRole } from "./helpers";

const showDemoCredentials =
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
  process.env.NODE_ENV !== "production";

interface AdminAuthGateProps {
  checkingAuth?: boolean;
  user: StaffUser | null;
  isEn: boolean;
  onStaffAuthenticated: (staffUser: StaffUser | null) => Promise<void>;
  onNonStaffUser: (clientUser: StaffUser) => void;
}

export function AdminAuthGate({
  checkingAuth = false,
  user,
  isEn,
  onStaffAuthenticated,
  onNonStaffUser,
}: AdminAuthGateProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  if (checkingAuth) {
    return (
      <div className="min-h-[65vh] bg-[#FCF6EC] py-24">
        <div className="section-container flex flex-col items-center justify-center gap-3 text-[#27221A]/70">
          <Loader2 className="h-7 w-7 animate-spin text-[#D2942D]" />
          <p className="ontor-h6">
            {isEn
              ? "VERIFYING STAFF SESSION..."
              : "স্টাফ সেশন যাচাই করা হচ্ছে..."}
          </p>
        </div>
      </div>
    );
  }

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });
      const json = (await res.json()) as { data?: unknown } & ApiErrorPayload;
      if (!res.ok) {
        setAuthError(
          json.error?.message ||
            (isEn
              ? "Invalid staff credentials."
              : "স্টাফ ইমেইল বা পাসওয়ার্ড সঠিক নয়।")
        );
        return;
      }
      const parsed = extractStaffUser(json.data);
      if (parsed && !isStaffRole(parsed.role)) {
        onNonStaffUser(parsed);
        setAuthError(
          isEn
            ? "This account has CLIENT access only. Sign in with an ADMIN or COORDINATOR account."
            : "এই অ্যাকাউন্টটি শুধুমাত্র ক্লায়েন্টের জন্য। অনুগ্রহ করে অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন।"
        );
        return;
      }
      await onStaffAuthenticated(parsed);
    } catch {
      setAuthError(
        isEn
          ? "Could not connect to authentication server."
          : "অথেনটিকেশন সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।"
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const inputClass =
    "w-full border border-[#27221A]/25 bg-transparent px-3.5 py-3 text-sm text-[#27221A] placeholder:text-[#27221A]/40 focus:border-[#27221A] focus:outline-none";

  return (
    <div className="bg-[#FCF6EC] text-[#27221A] py-12 md:py-20">
      <div className="section-container max-w-xl">
        <div className="border border-[#27221A]/25 bg-[#FCF6EC] overflow-hidden">
          <div className="bg-[#27221A] text-[#FCF6EC] p-6 sm:p-8 flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#D2942D] text-[#D2942D]">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <span className="ontor-h6 text-[#D2942D] block">
                {isEn ? "RESTRICTED STAFF ACCESS" : "সংরক্ষিত স্টাফ প্রবেশাধিকার"}
              </span>
              <h1 className="ontor-h3 text-[#FCF6EC]">
                {isEn ? "Admin Console" : "অ্যাডমিন কনসোল"}
              </h1>
              <p className="text-xs text-[#FCF6EC]/70">
                {isEn
                  ? "Ontor Event Management Coordinators & Admins · Banani HQ"
                  : "অন্তর ইভেন্ট ম্যানেজমেন্টের সমন্বয়কারী ও অ্যাডমিনদের জন্য"}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {user && !isStaffRole(user.role) && (
              <div className="border border-[#D2942D]/60 bg-[#F3EDE2] p-4 text-xs text-[#27221A] space-y-2">
                <p className="font-semibold">
                  {isEn
                    ? `Signed in as ${user.fullName} (${user.role})`
                    : `${user.fullName} (${user.role}) হিসেবে সাইন ইন আছেন`}
                </p>
                <p className="text-[#27221A]/75">
                  {isEn
                    ? "Client accounts cannot access internal operations. Sign in with a staff account below or return to your Client Portal."
                    : "ক্লায়েন্ট অ্যাকাউন্ট থেকে অ্যাডমিন প্যানেলে প্রবেশ করা যাবে না। নিচে স্টাফ অ্যাকাউন্ট দিয়ে লগইন করুন।"}
                </p>
                <Link
                  href="/my"
                  className="inline-flex items-center gap-1 ontor-h6 text-[#D2942D] underline"
                >
                  {isEn
                    ? "GO TO MY EVENTS PORTAL →"
                    : "আমার ইভেন্ট পোর্টালে যান →"}
                </Link>
              </div>
            )}

            {/* Demo Staff Credential Helper */}
            {showDemoCredentials && (
              <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1 text-xs">
                  <p className="ontor-h6 text-[#D2942D] flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5" />
                    {isEn ? "DEMO STAFF CREDENTIALS" : "ডেমো স্টাফ তথ্য"}
                  </p>
                  <p className="font-mono text-[#27221A]">
                    admin@ontorevents.com / OntorAdmin123!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("admin@ontorevents.com");
                    setPassword("OntorAdmin123!");
                    setAuthError(null);
                  }}
                  className="btn-gold py-2 px-3.5 shrink-0"
                >
                  {isEn ? "FILL STAFF DEMO" : "স্টাফ ডেমো পূরণ করুন"}
                </button>
              </div>
            )}

            {authError && (
              <div className="border border-rose-700/40 bg-rose-50 p-3.5 text-xs text-rose-950 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleStaffLogin} className="space-y-4">
              <div>
                <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                  {isEn ? "STAFF EMAIL" : "স্টাফ ইমেইল"}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ontorevents.com"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                  {isEn ? "PASSWORD" : "পাসওয়ার্ড"}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                  {isEn
                    ? "SIGN IN TO OPERATIONS CONSOLE"
                    : "অ্যাডমিন কনসোলে প্রবেশ করুন"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="flex items-center justify-between border-t border-[#27221A]/15 pt-4 ontor-h6 text-[#27221A]/70">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 hover:text-[#D2942D]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {isEn ? "BACK TO WEBSITE" : "ওয়েবসাইটে ফিরুন"}
              </Link>
              <Link href="/my" className="text-[#27221A] hover:text-[#D2942D]">
                {isEn ? "CLIENT PORTAL (/MY)" : "ক্লায়েন্ট পোর্টাল (/my)"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
