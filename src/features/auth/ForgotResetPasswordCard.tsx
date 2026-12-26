"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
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

  const inputClass =
    "w-full border border-[#27221A]/25 bg-transparent px-3.5 py-3 text-sm text-[#27221A] placeholder:text-[#27221A]/40 focus:border-[#27221A] focus:outline-none";

  return (
    <div className="bg-[#FCF6EC] text-[#27221A] py-12 md:py-20">
      <div className="section-container max-w-5xl">
        <div className="grid lg:grid-cols-12 border border-[#27221A]/20">
          {/* Main Form Card */}
          <div className="lg:col-span-7 bg-[#FCF6EC] p-6 sm:p-10 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2.5">
                <div className="w-[160px] border-t border-[#27221A] pt-2">
                  <span className="ontor-h6 text-[#D2942D]">
                    {SITE_BRAND.shortName} · {isEn ? "ACCOUNT RECOVERY" : "অ্যাকাউন্ট রিকভারি"}
                  </span>
                </div>
                <h1 className="ontor-h3 text-[#27221A] flex items-center gap-2.5">
                  {isResetMode ? (
                    <Lock className="h-5 w-5 text-[#D2942D]" />
                  ) : (
                    <KeyRound className="h-5 w-5 text-[#D2942D]" />
                  )}
                  {isResetMode
                    ? isEn
                      ? "Set a New Password"
                      : "নতুন পাসওয়ার্ড সেট করুন"
                    : isEn
                      ? "Reset Your Password"
                      : "পাসওয়ার্ড রিসেট করুন"}
                </h1>
              </div>

              <button
                type="button"
                onClick={toggleLocale}
                className="border border-[#27221A]/25 px-3 py-1.5 ontor-h6 text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
              >
                {isEn ? "বাংলা" : "EN"}
              </button>
            </div>

            {errorMessage && (
              <div className="border border-rose-700/40 bg-rose-50 p-4 text-xs text-rose-900 space-y-1">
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
                <div className="border border-emerald-700/35 bg-emerald-50 p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h2 className="text-sm font-bold text-emerald-950">
                        {isEn
                          ? "Password updated successfully"
                          : "পাসওয়ার্ড সফলভাবে আপডেট হয়েছে"}
                      </h2>
                      <p className="text-xs text-emerald-900/80">
                        {isEn
                          ? "You can now sign in to your My Events Portal using your new password."
                          : "এখন আপনি নতুন পাসওয়ার্ড দিয়ে আপনার ইভেন্ট পোর্টালে সাইন ইন করতে পারবেন।"}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/my"
                    className="ontor-rect-btn ontor-rect-btn--solid-dark w-full"
                  >
                    <span>{isEn ? "CONTINUE TO SIGN IN" : "সাইন ইন পেজে যান"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <p className="ontor-p-sm text-[#27221A]/75">
                    {isEn
                      ? "Choose a strong new password of at least 8 characters for your Ontor Events account."
                      : "আপনার অন্তর ইভেন্টস অ্যাকাউন্টের জন্য কমপক্ষে ৮ অক্ষরের একটি নতুন পাসওয়ার্ড দিন।"}
                  </p>

                  <div>
                    <label
                      htmlFor="new-password"
                      className="block ontor-h6 text-[#27221A]/75 mb-1.5"
                    >
                      {isEn
                        ? "NEW PASSWORD (MIN 8 CHARACTERS)"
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
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="block ontor-h6 text-[#27221A]/75 mb-1.5"
                    >
                      {isEn ? "CONFIRM NEW PASSWORD" : "নতুন পাসওয়ার্ড নিশ্চিত করুন"}
                    </label>
                    <input
                      id="confirm-password"
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="********"
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="ontor-rect-btn ontor-rect-btn--solid-dark w-full disabled:opacity-60"
                  >
                    <span className="inline-flex items-center gap-2">
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" />
                      )}
                      {isEn ? "UPDATE PASSWORD" : "পাসওয়ার্ড আপডেট করুন"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <div className="text-center pt-1">
                    <Link
                      href="/my/reset-password"
                      className="ontor-h6 text-[#D2942D] hover:underline"
                    >
                      {isEn
                        ? "NEED A FRESH RESET LINK? REQUEST ONE HERE"
                        : "নতুন রিসেট লিংক প্রয়োজন? এখানে অনুরোধ করুন"}
                    </Link>
                  </div>
                </form>
              )
            ) : requestSent ? (
              <div className="space-y-4">
                <div className="border border-emerald-700/35 bg-emerald-50 p-5 space-y-2">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h2 className="text-sm font-bold text-emerald-950">
                        {isEn ? "Check your email inbox" : "আপনার ইমেইল ইনবক্স দেখুন"}
                      </h2>
                      <p className="text-xs text-emerald-900/80">
                        {isEn
                          ? "If an account exists for that email address, we have sent a password reset link valid for 30 minutes."
                          : "এই ইমেইলে কোনো অ্যাকাউন্ট থাকলে ৩০ মিনিট মেয়াদী একটি পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।"}
                      </p>
                    </div>
                  </div>
                </div>

                {devResetUrl && (
                  <div className="border border-[#D2942D]/60 bg-[#F3EDE2] p-4 space-y-2.5">
                    <p className="ontor-h6 text-[#D2942D]">
                      {isEn
                        ? "LOCAL DEVELOPMENT RESET LINK"
                        : "লোকাল ডেভেলপমেন্ট রিসেট লিংক"}
                    </p>
                    <p className="text-xs text-[#27221A]/80">
                      {isEn
                        ? "RESEND_API_KEY is not configured in this local environment. Use the direct link below to test setting a new password:"
                        : "লোকাল এনভায়রনমেন্টে ইমেইল কী সেট করা নেই। পরীক্ষা করতে নিচের লিংকটি ব্যবহার করুন:"}
                    </p>
                    <Link
                      href={devResetUrl}
                      className="inline-flex items-center gap-2 bg-[#27221A] px-3.5 py-2 ontor-h6 text-[#FCF6EC] hover:bg-[#D2942D] hover:text-[#27221A] transition-colors break-all"
                    >
                      {isEn
                        ? "OPEN PASSWORD RESET FORM"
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
                  className="ontor-rect-btn ontor-rect-btn--outline-dark w-full"
                >
                  <span>
                    {isEn
                      ? "SEND TO ANOTHER EMAIL ADDRESS"
                      : "অন্য ইমেইলে আবার পাঠান"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestReset} className="space-y-4">
                <p className="ontor-p-sm text-[#27221A]/75">
                  {isEn
                    ? "Enter the email address linked to your My Events Portal account and we will send you a 30-minute reset link."
                    : "আপনার ইভেন্ট পোর্টাল অ্যাকাউন্টের ইমেইল ঠিকানা দিন। আমরা ৩০ মিনিট মেয়াদী একটি রিসেট লিংক পাঠাব।"}
                </p>

                <div>
                  <label
                    htmlFor="reset-email"
                    className="block ontor-h6 text-[#27221A]/75 mb-1.5"
                  >
                    {isEn ? "ACCOUNT EMAIL ADDRESS" : "অ্যাকাউন্ট ইমেইল ঠিকানা"}
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@ontorevents.com"
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="ontor-rect-btn ontor-rect-btn--solid-dark w-full disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Mail className="h-4 w-4" />
                    )}
                    {isEn ? "SEND PASSWORD RESET LINK" : "পাসওয়ার্ড রিসেট লিংক পাঠান"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            <div className="flex items-center justify-between border-t border-[#27221A]/15 pt-4 ontor-h6 text-[#27221A]/70">
              <Link
                href="/my"
                className="inline-flex items-center gap-1.5 hover:text-[#D2942D]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {isEn ? "BACK TO SIGN IN" : "সাইন ইন পেজে ফিরুন"}
              </Link>
              <Link href="/" className="hover:text-[#D2942D]">
                {isEn ? "WEBSITE HOME" : "হোমপেজ"}
              </Link>
            </div>
          </div>

          {/* Right Security Panel */}
          <div className="lg:col-span-5 bg-[#27221A] text-[#FCF6EC] p-6 sm:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-[#27221A]/20">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center border border-[#D2942D]/50 text-[#D2942D]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="ontor-h5 text-[#FCF6EC]">
                    {isEn ? "ACCOUNT SECURITY" : "অ্যাকাউন্ট নিরাপত্তা"}
                  </h2>
                  <p className="text-xs text-[#FCF6EC]/65">
                    {isEn
                      ? "Single-use time-limited reset tokens"
                      : "নিরাপদ এককালীন রিসেট লিংক"}
                  </p>
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[#FCF6EC]/80 pt-2">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D2942D] mt-0.5" />
                  <span>
                    {isEn
                      ? "Reset links expire automatically after 30 minutes and can only be used once."
                      : "রিসেট লিংক ৩০ মিনিট পর স্বয়ংক্রিয়ভাবে মেয়াদোত্তীর্ণ হয় এবং একবারই ব্যবহার করা যায়।"}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D2942D] mt-0.5" />
                  <span>
                    {isEn
                      ? "Your quotations, bookings, and guest RSVP lists remain intact after resetting."
                      : "পাসওয়ার্ড রিসেট করলেও আপনার কোটেশন, বুকিং ও অতিথি তালিকা সুরক্ষিত থাকে।"}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D2942D] mt-0.5" />
                  <span>
                    {isEn
                      ? "Need direct assistance? Call our Banani desk at +880 1700-000000."
                      : "সরাসরি সহায়তার জন্য আমাদের বনানী অফিসে কল করুন: +880 1700-000000।"}
                  </span>
                </li>
              </ul>
            </div>

            <div className="border-t border-[#FCF6EC]/15 pt-4 ontor-h6 text-[#FCF6EC]/50">
              ONTOR EVENT MANAGEMENT · BANANI, DHAKA
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
