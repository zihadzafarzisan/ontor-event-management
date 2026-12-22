"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Loader2,
  Lock,
  ShieldAlert,
} from "lucide-react";
import type { ApiErrorPayload, StaffUser } from "./types";
import { extractStaffUser, isStaffRole } from "./helpers";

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
      <div className="min-h-[65vh] bg-ivory py-20">
        <div className="section-container flex flex-col items-center justify-center gap-3 text-navy/70">
          <Loader2 className="h-8 w-8 animate-spin text-teal" />
          <p className="text-sm font-medium">
            {isEn
              ? "Verifying staff session..."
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

  return (
    <div className="bg-ivory py-12 md:py-20">
      <div className="section-container max-w-xl">
        <div className="rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xl space-y-6">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-gold">
              <ShieldAlert className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-navy">
                {isEn
                  ? "Operations Admin Console"
                  : "অপারেশনস অ্যাডমিন কনসোল"}
              </h1>
              <p className="text-xs text-navy/70">
                {isEn
                  ? "Restricted to Ontor Event Management Coordinators & Admins"
                  : "শুধুমাত্র অন্তর ইভেন্ট ম্যানেজমেন্টের সমন্বয়কারী ও অ্যাডমিনদের জন্য"}
              </p>
            </div>
          </div>

          {user && !isStaffRole(user.role) && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 space-y-2">
              <p className="font-semibold">
                {isEn
                  ? `Signed in as ${user.fullName} (${user.role})`
                  : `${user.fullName} (${user.role}) হিসেবে সাইন ইন আছেন`}
              </p>
              <p>
                {isEn
                  ? "Client accounts cannot access internal operations. Sign in with a staff account below or return to your Client Portal."
                  : "ক্লায়েন্ট অ্যাকাউন্ট থেকে অ্যাডমিন প্যানেলে প্রবেশ করা যাবে না। নিচে স্টাফ অ্যাকাউন্ট দিয়ে লগইন করুন।"}
              </p>
              <Link
                href="/my"
                className="inline-flex items-center gap-1 font-semibold text-teal underline"
              >
                {isEn
                  ? "Go to My Events Portal →"
                  : "আমার ইভেন্ট পোর্টালে যান →"}
              </Link>
            </div>
          )}

          {/* Demo Staff Credential Helper */}
          <div className="rounded-xl bg-navy p-4 text-white flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5 text-xs">
              <p className="font-semibold text-gold flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5" />
                {isEn ? "Demo Staff Credentials" : "ডেমো স্টাফ তথ্য"}
              </p>
              <p className="font-mono text-white/90">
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
              className="rounded-lg bg-gold px-3 py-2 text-xs font-semibold text-navy hover:bg-[#c8a45f] transition shrink-0 cursor-pointer"
            >
              {isEn ? "Fill Staff Demo" : "স্টাফ ডেমো পূরণ করুন"}
            </button>
          </div>

          {authError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleStaffLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                {isEn ? "Staff Email" : "স্টাফ ইমেইল"}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ontorevents.com"
                className="w-full rounded-lg border border-card-border px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                {isEn ? "Password" : "পাসওয়ার্ড"}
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
              {isEn
                ? "Sign In to Operations Console"
                : "অ্যাডমিন কনসোলে প্রবেশ করুন"}
            </button>
          </form>

          <div className="flex items-center justify-between border-t border-card-border pt-4 text-xs text-navy/70">
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-teal"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isEn ? "Back to website" : "ওয়েবসাইটে ফিরুন"}
            </Link>
            <Link
              href="/my"
              className="font-semibold text-teal hover:underline"
            >
              {isEn ? "Client Portal (/my)" : "ক্লায়েন্ট পোর্টাল (/my)"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
