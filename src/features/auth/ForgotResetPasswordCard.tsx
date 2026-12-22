"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useLocale } from "@/components/LocaleContext";
import { SITE_BRAND } from "@/data/site";

interface ForgotResetPasswordCardProps {
  initialToken?: string;
}

interface ApiResponsePayload<T> {
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

export function ForgotResetPasswordCard({
  initialToken = "",
}: ForgotResetPasswordCardProps) {
  const { locale, toggleLocale } = useLocale();
  const isEn = locale === "en";

  const [token, setToken] = useState(initialToken);
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);
  const [requestSent, setRequestSent] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    setToken(initialToken);
    setErrorMessage(null);
    setFieldErrors([]);
    if (initialToken) {
      setRequestSent(false);
      setResetSuccess(false);
    }
  }, [initialToken]);

  const isResetMode = token.trim().length > 0;

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setFieldErrors([]);
    setDevResetUrl(null);

    try {
      const res = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          locale,
        }),
      });
      const payload = (await res
        .json()
        .catch(() => null)) as ApiResponsePayload<{
        message?: string;
        devResetUrl?: string;
      }> | null;

      if (!res.ok) {
        setErrorMessage(
          payload?.error?.message ||
            (isEn
              ? "Unable to process password reset request."
              : "পাসওয়ার্ড রিসেট অনুরোধ প্রক্রিয়া করা যায়নি।")
        );
        if (payload?.error?.details?.length) {
          setFieldErrors(payload.error.details.map((d) => d.message));
        }
        return;
      }

      setRequestSent(true);
      if (payload?.data?.devResetUrl) {
        setDevResetUrl(payload.data.devResetUrl);
      }
    } catch {
      setErrorMessage(
        isEn
          ? "Network error. Please try again in a moment."
          : "নেটওয়ার্ক ত্রুটি হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors([]);

    if (newPassword.length < 8) {
      setErrorMessage(
        isEn
          ? "New password must be at least 8 characters long."
          : "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage(
        isEn
          ? "Passwords do not match. Please re-enter both fields."
          : "পাসওয়ার্ড দুটি মেলেনি। অনুগ্রহ করে আবার লিখুন।"
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token.trim(),
          newPassword,
        }),
      });
      const payload = (await res
        .json()
        .catch(() => null)) as ApiResponsePayload<{
        message?: string;
        email?: string;
      }> | null;

      if (!res.ok) {
        setErrorMessage(
          payload?.error?.message ||
            (isEn
              ? "This reset link is invalid or has expired."
              : "এই রিসেট লিংকটি অবৈধ বা মেয়াদোত্তীর্ণ।")
        );
        if (payload?.error?.details?.length) {
          setFieldErrors(payload.error.details.map((d) => d.message));
        }
        return;
      }

      setResetSuccess(true);
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setErrorMessage(
        isEn
          ? "Network error while updating your password."
          : "পাসওয়ার্ড আপডেট করার সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-ivory py-12 md:py-20">
      <div className="section-container max-w-4xl">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Main Form Card */}
          <div className="lg:col-span-7 rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-gold shadow-sm">
                  {isResetMode ? (
                    <Lock className="h-6 w-6" />
                  ) : (
                    <KeyRound className="h-6 w-6" />
                  )}
                </span>
                <div>
                  <h1 className="text-xl md:text-2xl font-bold text-navy">
                    {isResetMode
                      ? isEn
                        ? "Set a New Password"
                        : "নতুন পাসওয়ার্ড সেট করুন"
                      : isEn
                        ? "Reset Your Password"
                        : "পাসওয়ার্ড রিসেট করুন"}
                  </h1>
                  <p className="text-xs text-navy/70">
                    {SITE_BRAND.name} ·{" "}
                    {isEn ? "My Events Portal" : "আমার ইভেন্ট পোর্টাল"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleLocale}
                className="rounded-lg border border-card-border bg-ivory px-2.5 py-1.5 text-xs font-semibold text-navy hover:border-teal hover:text-teal transition cursor-pointer"
              >
                {isEn ? "বাংলা" : "EN"}
              </button>
            </div>

            {errorMessage && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 space-y-1">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
                {fieldErrors.length > 0 && (
                  <ul className="list-disc pl-5 space-y-0.5">
                    {fieldErrors.map((msg, i) => (
                      <li key={i}>{msg}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {isResetMode ? (
              resetSuccess ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h2 className="text-sm font-bold text-emerald-900">
                        {isEn
                          ? "Password updated successfully"
                          : "পাসওয়ার্ড সফলভাবে আপডেট হয়েছে"}
                      </h2>
                      <p className="text-xs text-emerald-800">
                        {isEn
                          ? "You can now sign in to your My Events Portal using your new password."
                          : "এখন আপনি নতুন পাসওয়ার্ড দিয়ে আপনার ইভেন্ট পোর্টালে সাইন ইন করতে পারবেন।"}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/my"
                    className="btn-gold w-full py-2.5 text-sm text-center"
                  >
                    {isEn ? "Continue to Sign In" : "সাইন ইন পেজে যান"}
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <p className="text-xs text-navy/75">
                    {isEn
                      ? "Choose a strong new password of at least 8 characters for your Ontor Events account."
                      : "আপনার অন্তর ইভেন্টস অ্যাকাউন্টের জন্য কমপক্ষে ৮ অক্ষরের একটি নতুন পাসওয়ার্ড দিন।"}
                  </p>

                  <div>
                    <label
                      htmlFor="new-password"
                      className="block text-xs font-semibold text-navy mb-1.5"
                    >
                      {isEn
                        ? "New Password (min 8 characters)"
                        : "নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)"}
                    </label>
                    <input
                      id="new-password"
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="********"
                      className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="block text-xs font-semibold text-navy mb-1.5"
                    >
                      {isEn ? "Confirm New Password" : "নতুন পাসওয়ার্ড নিশ্চিত করুন"}
                    </label>
                    <input
                      id="confirm-password"
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="********"
                      className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold w-full py-3 text-sm disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" />
                    )}
                    {isEn ? "Update Password" : "পাসওয়ার্ড আপডেট করুন"}
                  </button>

                  <div className="text-center pt-1">
                    <Link
                      href="/my/reset-password"
                      className="text-xs font-semibold text-teal hover:underline"
                    >
                      {isEn
                        ? "Need a fresh reset link? Request one here"
                        : "নতুন রিসেট লিংক প্রয়োজন? এখানে অনুরোধ করুন"}
                    </Link>
                  </div>
                </form>
              )
            ) : requestSent ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h2 className="text-sm font-bold text-emerald-900">
                        {isEn ? "Check your email inbox" : "আপনার ইমেইল ইনবক্স দেখুন"}
                      </h2>
                      <p className="text-xs text-emerald-800">
                        {isEn
                          ? "If an account exists for that email address, we have sent a password reset link valid for 30 minutes."
                          : "এই ইমেইলে কোনো অ্যাকাউন্ট থাকলে ৩০ মিনিট মেয়াদী একটি পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।"}
                      </p>
                    </div>
                  </div>
                </div>

                {devResetUrl && (
                  <div className="rounded-xl border border-gold/60 bg-notice-bg p-4 space-y-2">
                    <p className="text-xs font-bold text-notice-text">
                      {isEn
                        ? "Local Development Reset Link"
                        : "লোকাল ডেভেলপমেন্ট রিসেট লিংক"}
                    </p>
                    <p className="text-[11px] text-notice-text/90">
                      {isEn
                        ? "RESEND_API_KEY is not configured in this local environment. Use the direct link below to test setting a new password:"
                        : "লোকাল এনভায়রনমেন্টে ইমেইল কী সেট করা নেই। পরীক্ষা করতে নিচের লিংকটি ব্যবহার করুন:"}
                    </p>
                    <Link
                      href={devResetUrl}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-gold hover:bg-navy-light transition break-all"
                    >
                      {isEn
                        ? "Open Password Reset Form"
                        : "পাসওয়ার্ড রিসেট ফর্ম খুলুন"}
                    </Link>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setRequestSent(false);
                    setDevResetUrl(null);
                    setErrorMessage(null);
                  }}
                  className="btn-outline-navy w-full py-2.5 text-xs"
                >
                  {isEn
                    ? "Send to another email address"
                    : "অন্য ইমেইলে আবার পাঠান"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestReset} className="space-y-4">
                <p className="text-xs text-navy/75">
                  {isEn
                    ? "Enter the email address linked to your My Events Portal account and we will send you a 30-minute reset link."
                    : "আপনার ইভেন্ট পোর্টাল অ্যাকাউন্টের ইমেইল ঠিকানা দিন। আমরা ৩০ মিনিট মেয়াদী একটি রিসেট লিংক পাঠাব।"}
                </p>

                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold text-navy mb-1.5"
                  >
                    {isEn ? "Account Email Address" : "অ্যাকাউন্ট ইমেইল ঠিকানা"}
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@ontorevents.com"
                    className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold w-full py-3 text-sm disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Mail className="h-4 w-4" />
                  )}
                  {isEn ? "Send Password Reset Link" : "পাসওয়ার্ড রিসেট লিংক পাঠান"}
                </button>
              </form>
            )}

            <div className="flex items-center justify-between border-t border-card-border pt-4 text-xs text-navy/70">
              <Link
                href="/my"
                className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {isEn ? "Back to Sign In" : "সাইন ইন পেজে ফিরুন"}
              </Link>
              <Link href="/" className="hover:text-teal">
                {isEn ? "Website Home" : "হোমপেজ"}
              </Link>
            </div>
          </div>

          {/* Security Guidance Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-navy p-6 text-white shadow-xl space-y-4 border border-navy-light">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/20 text-gold">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-white">
                    {isEn ? "Account Recovery" : "অ্যাকাউন্ট রিকভারি"}
                  </h2>
                  <p className="text-xs text-white/70">
                    {isEn
                      ? "Secure single-use reset tokens"
                      : "নিরাপদ এককালীন রিসেট লিংক"}
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-white/85">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                  <span>
                    {isEn
                      ? "Reset links expire automatically after 30 minutes and can only be used once."
                      : "রিসেট লিংক ৩০ মিনিট পর স্বয়ংক্রিয়ভাবে মেয়াদোত্তীর্ণ হয় এবং একবারই ব্যবহার করা যায়।"}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                  <span>
                    {isEn
                      ? "Your quotations, bookings, and guest RSVP lists remain intact after resetting."
                      : "পাসওয়ার্ড রিসেট করলেও আপনার কোটেশন, বুকিং ও অতিথি তালিকা সুরক্ষিত থাকে।"}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                  <span>
                    {isEn
                      ? "Need direct assistance? Call our Banani desk at +880 1700-000000."
                      : "সরাসরি সহায়তার জন্য আমাদের বনানী অফিসে কল করুন: +880 1700-000000।"}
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
