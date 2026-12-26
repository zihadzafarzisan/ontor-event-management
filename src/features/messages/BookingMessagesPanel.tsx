"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Send,
  ShieldCheck,
  User,
} from "lucide-react";
import { useLocale } from "@/components/LocaleContext";
import { portalFetchJson } from "@/features/portal/helpers";
import type { UserRole } from "@/features/portal/types";

interface BookingMessageItem {
  id: string;
  bookingId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  attachmentLabel?: string | null;
  attachmentUrl?: string | null;
  notifyWhatsApp: boolean;
  createdAt: string;
}

function isStaffRole(role: UserRole): boolean {
  return role === "COORDINATOR" || role === "ADMIN" || role === "SUPER_ADMIN";
}

function formatMessageTime(isoDate: string, locale: "en" | "bn"): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleString(locale === "en" ? "en-GB" : "bn-BD", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getRoleBadgeLabel(role: UserRole, isEn: boolean): string {
  if (role === "SUPER_ADMIN" || role === "ADMIN") {
    return isEn ? "Ontor Coordinator" : "অন্তর সমন্বয়কারী";
  }
  if (role === "COORDINATOR") {
    return isEn ? "Event Coordinator" : "ইভেন্ট সমন্বয়কারী";
  }
  return isEn ? "Client" : "ক্লায়েন্ট";
}

export function BookingMessagesPanel({
  bookingId,
  bookingCode,
}: {
  bookingId: string;
  bookingCode?: string;
}) {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const [messages, setMessages] = useState<BookingMessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [body, setBody] = useState("");
  const [showAttachmentFields, setShowAttachmentFields] = useState(false);
  const [attachmentLabel, setAttachmentLabel] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [notifyWhatsApp, setNotifyWhatsApp] = useState(false);

  const loadMessages = useCallback(async () => {
    if (!bookingId) {
      setMessages([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await portalFetchJson<BookingMessageItem[]>(
        `/api/v1/bookings/${encodeURIComponent(bookingId)}/messages`
      );
      if (!res.ok) {
        setErrorMsg(
          res.error?.message ||
            (isEn
              ? "Could not load conversation history."
              : "বার্তার তালিকা লোড করা যায়নি।")
        );
        setMessages([]);
        return;
      }
      setMessages(Array.isArray(res.data) ? res.data : []);
    } catch {
      setErrorMsg(
        isEn
          ? "Network error while loading messages."
          : "বার্তা লোড করার সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setLoading(false);
    }
  }, [bookingId, isEn]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = body.trim();
    if (!bookingId || !trimmed || sending) return;

    setSending(true);
    setErrorMsg(null);
    setStatusNotice(null);

    try {
      const res = await portalFetchJson<BookingMessageItem>(
        `/api/v1/bookings/${encodeURIComponent(bookingId)}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            body: trimmed,
            attachmentLabel: attachmentLabel.trim() || null,
            attachmentUrl: attachmentUrl.trim() || null,
            notifyWhatsApp,
          }),
        }
      );

      if (!res.ok || !res.data) {
        setErrorMsg(
          res.error?.details?.[0]?.message ||
            res.error?.message ||
            (isEn ? "Failed to send message." : "বার্তা পাঠানো যায়নি।")
        );
        return;
      }

      setMessages((prev) => [...prev, res.data as BookingMessageItem]);
      setBody("");
      setAttachmentLabel("");
      setAttachmentUrl("");
      setShowAttachmentFields(false);
      setStatusNotice(
        notifyWhatsApp
          ? isEn
            ? "Message posted and WhatsApp alert queued."
            : "বার্তা পাঠানো হয়েছে এবং হোয়াটসঅ্যাপ নোটিফিকেশন যুক্ত হয়েছে।"
          : isEn
            ? "Message posted to the booking thread."
            : "বুকিং থ্রেডে বার্তা যুক্ত হয়েছে।"
      );
      setNotifyWhatsApp(false);
    } catch {
      setErrorMsg(
        isEn
          ? "Network error while sending message."
          : "বার্তা পাঠানোর সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="border border-[#27221A]/25 bg-[#FCF6EC] overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27221A]/20 bg-[#27221A] px-5 py-4 text-[#FCF6EC]">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center border border-[#D2942D]/45 text-[#D2942D]">
            <MessageSquare className="h-4 w-4" />
          </span>
          <div>
            <h3 className="ontor-h5 text-[#FCF6EC] flex flex-wrap items-center gap-2">
              <span>{isEn ? "EVENT PLANNING THREAD" : "ইভেন্ট পরিকল্পনা বার্তা"}</span>
              {bookingCode ? (
                <span className="border border-[#D2942D]/50 bg-[#D2942D]/15 px-2 py-0.5 font-mono text-[10px] text-[#D2942D]">
                  {bookingCode}
                </span>
              ) : null}
            </h3>
            <p className="text-[11px] text-[#FCF6EC]/70 mt-0.5">
              {isEn
                ? "Direct updates, floor plans, and stage approvals with your coordinator."
                : "আপনার সমন্বয়কারীর সাথে সরাসরি আপডেট, ফ্লোর প্ল্যান ও স্টেজ অনুমোদন।"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadMessages()}
          disabled={loading}
          className="btn-outline-light py-1.5 px-3 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          {isEn ? "REFRESH" : "রিফ্রেশ"}
        </button>
      </div>

      {errorMsg && (
        <div className="mx-5 mt-4 flex items-center gap-2 border border-rose-700/40 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-950">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusNotice && (
        <div className="mx-5 mt-4 flex items-center justify-between gap-2 border border-emerald-700/35 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-950">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{statusNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="ontor-h6 opacity-70 hover:opacity-100 cursor-pointer"
          >
            {isEn ? "DISMISS" : "বন্ধ"}
          </button>
        </div>
      )}

      {/* Message Feed */}
      <div className="bg-[#F3EDE2]/70 px-5 py-5 space-y-4 max-h-[460px] overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-[#27221A]/70">
            <Loader2 className="h-4 w-4 animate-spin text-[#D2942D]" />
            <span>
              {isEn ? "Loading booking conversation..." : "বার্তা লোড হচ্ছে..."}
            </span>
          </div>
        ) : messages.length === 0 ? (
          <div className="border border-dashed border-[#27221A]/25 bg-[#FCF6EC] py-10 px-4 text-center space-y-1.5">
            <MessageSquare className="mx-auto h-7 w-7 text-[#27221A]/30" />
            <p className="text-sm font-semibold text-[#27221A]">
              {isEn ? "No messages yet" : "এখনও কোনো বার্তা নেই"}
            </p>
            <p className="text-xs text-[#27221A]/65">
              {isEn
                ? "Start the thread below to share decor notes, menu tweaks, or floor plans."
                : "সাজসজ্জা, মেনু বা ফ্লোর প্ল্যান নিয়ে নিচে আপনার প্রথম বার্তা লিখুন।"}
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const staff = isStaffRole(msg.senderRole);
            return (
              <div
                key={msg.id}
                className={`flex ${staff ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`w-full max-w-[85%] border p-4 space-y-2.5 ${
                    staff
                      ? "border-[#27221A] bg-[#27221A] text-[#FCF6EC]"
                      : "border-[#27221A]/25 bg-[#FCF6EC] text-[#27221A]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center border ${
                          staff
                            ? "border-[#D2942D]/50 text-[#D2942D]"
                            : "border-[#27221A]/25 text-[#27221A]"
                        }`}
                      >
                        {staff ? (
                          <ShieldCheck className="h-3.5 w-3.5" />
                        ) : (
                          <User className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span className="text-xs font-bold">{msg.senderName}</span>
                      <span
                        className={`px-2 py-0.5 ontor-h6 ${
                          staff
                            ? "bg-[#FCF6EC]/10 text-[#D2942D]"
                            : "bg-[#F3EDE2] text-[#27221A]/75"
                        }`}
                      >
                        {getRoleBadgeLabel(msg.senderRole, isEn)}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] ${
                        staff ? "text-[#FCF6EC]/60" : "text-[#27221A]/55"
                      }`}
                    >
                      {formatMessageTime(msg.createdAt, locale)}
                    </span>
                  </div>

                  <p
                    className={`text-sm leading-relaxed whitespace-pre-wrap ${
                      staff ? "text-[#FCF6EC]/90" : "text-[#27221A]/90"
                    }`}
                  >
                    {msg.body}
                  </p>

                  {(msg.attachmentLabel || msg.attachmentUrl || msg.notifyWhatsApp) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {(msg.attachmentLabel || msg.attachmentUrl) &&
                        (msg.attachmentUrl ? (
                          <a
                            href={msg.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              staff
                                ? "border-[#D2942D]/45 text-[#D2942D] hover:bg-[#FCF6EC]/10"
                                : "border-[#27221A]/25 bg-[#F3EDE2] text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC]"
                            }`}
                          >
                            <Paperclip className="h-3 w-3 shrink-0" />
                            <span>
                              {msg.attachmentLabel ||
                                (isEn ? "View Attachment" : "সংযুক্তি দেখুন")}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
                          </a>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold ${
                              staff
                                ? "border-[#FCF6EC]/25 text-[#FCF6EC]/90"
                                : "border-[#27221A]/20 bg-[#F3EDE2] text-[#27221A]/80"
                            }`}
                          >
                            <Paperclip className="h-3 w-3 shrink-0" />
                            <span>{msg.attachmentLabel}</span>
                          </span>
                        ))}

                      {msg.notifyWhatsApp && (
                        <span
                          className={`inline-flex items-center gap-1 border px-2 py-0.5 ontor-h6 ${
                            staff
                              ? "bg-emerald-500/15 text-emerald-200 border-emerald-400/35"
                              : "bg-emerald-50 text-emerald-900 border-emerald-700/30"
                          }`}
                        >
                          {isEn ? "WHATSAPP ALERT" : "হোয়াটসঅ্যাপ সতর্কতা"}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSend}
        className="border-t border-[#27221A]/20 bg-[#FCF6EC] p-5 space-y-3"
      >
        <label className="block ontor-h6 text-[#27221A]/75">
          {isEn ? "WRITE A REPLY" : "নতুন বার্তা লিখুন"}
        </label>
        <textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              void handleSend(e);
            }
          }}
          placeholder={
            isEn
              ? "Share seating notes, stage mockup feedback, or schedule questions..."
              : "আসন বিন্যাস, স্টেজ ডিজাইন বা সময়সূচী সম্পর্কে বার্তা লিখুন..."
          }
          className="w-full border border-[#27221A]/25 bg-transparent px-3.5 py-2.5 text-sm text-[#27221A] placeholder:text-[#27221A]/40 focus:border-[#27221A] focus:outline-none"
          required
        />

        {showAttachmentFields && (
          <div className="grid gap-3 border border-[#27221A]/20 bg-[#F3EDE2] p-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block ontor-h6 text-[#27221A]/75">
                {isEn
                  ? "ATTACHMENT LABEL (E.G. STAGE MOCKUP)"
                  : "সংযুক্তির শিরোনাম (যেমন: স্টেজ মকআপ)"}
              </label>
              <input
                type="text"
                value={attachmentLabel}
                onChange={(e) => setAttachmentLabel(e.target.value)}
                placeholder={
                  isEn
                    ? "Ballroom Floor Plan PDF"
                    : "বলরুম ফ্লোর প্ল্যান পিডিএফ"
                }
                className="w-full border border-[#27221A]/25 bg-[#FCF6EC] px-3 py-2 text-xs text-[#27221A] focus:border-[#27221A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block ontor-h6 text-[#27221A]/75">
                {isEn ? "ATTACHMENT LINK (HTTPS:// OR /...)" : "সংযুক্তির লিংক"}
              </label>
              <input
                type="text"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                placeholder="https://example.com/floor-plan.pdf"
                className="w-full border border-[#27221A]/25 bg-[#FCF6EC] px-3 py-2 text-xs text-[#27221A] focus:border-[#27221A] focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShowAttachmentFields((prev) => !prev)}
              className="inline-flex items-center gap-1.5 border border-[#27221A]/25 bg-[#F3EDE2] px-3 py-2 ontor-h6 text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
            >
              <Paperclip className="h-3.5 w-3.5" />
              {showAttachmentFields
                ? isEn
                  ? "HIDE ATTACHMENT"
                  : "সংযুক্তি লুকান"
                : isEn
                  ? "ATTACH LINK"
                  : "লিংক সংযুক্ত করুন"}
            </button>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#27221A]/85 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={notifyWhatsApp}
                onChange={(e) => setNotifyWhatsApp(e.target.checked)}
                className="h-4 w-4 accent-[#27221A] cursor-pointer"
              />
              <span>
                {isEn ? "Notify via WhatsApp" : "হোয়াটসঅ্যাপে জানান"}
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={sending || !body.trim()}
            className="btn-gold py-2.5 px-5 disabled:opacity-50"
          >
            {sending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{isEn ? "SEND MESSAGE" : "বার্তা পাঠান"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
