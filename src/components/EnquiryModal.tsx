"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, MessageCircle, Phone, X } from "lucide-react";
import { OCCASIONS, SITE_BRAND } from "@/data/site";
import { useEnquiry } from "@/components/EnquiryContext";
import { useLocale } from "@/components/LocaleContext";

export function EnquiryModal() {
  const { isOpen, prefill, closeEnquiry } = useEnquiry();
  const { locale } = useLocale();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventType, setEventType] = useState(OCCASIONS[0].title.en);
  const [eventDate, setEventDate] = useState("");
  const [guests, setGuests] = useState<string>("300");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      if (prefill.eventType) setEventType(prefill.eventType);
      if (prefill.guests) setGuests(String(prefill.guests));
      if (prefill.message !== undefined) setMessage(prefill.message);
    }
  }, [isOpen, prefill]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
    >
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-card-border">
        <div className="sticky top-0 flex items-center justify-between border-b border-card-border bg-white px-6 py-4 z-10">
          <div>
            <h2 id="enquiry-modal-title" className="text-lg font-bold text-navy">
              {locale === "en" ? "Plan your event with us" : "আমাদের সাথে ইভেন্ট পরিকল্পনা করুন"}
            </h2>
            <p className="text-xs text-navy/65">
              {locale === "en"
                ? "Free, non-binding enquiry · Itemised BDT quotation"
                : "বিনামূল্যে অনুসন্ধান · বিস্তারিত BDT কোটেশন"}
            </p>
          </div>
          <button
            type="button"
            onClick={closeEnquiry}
            className="rounded-lg p-1.5 text-navy/60 hover:bg-ivory hover:text-navy cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <CheckCircle2 className="h-12 w-12 text-teal mx-auto" />
              <h3 className="text-xl font-bold text-navy">
                {locale === "en" ? "Enquiry Ready!" : "আপনার অনুসন্ধান প্রস্তুত!"}
              </h3>
              <p className="text-sm text-navy/75 max-w-md mx-auto">
                {locale === "en"
                  ? "Thank you, " + (name || "Guest") + ". Your event brief for " + eventType + " (" + guests + " guests) has been captured locally in this preview. Connect a backend API or email handler to persist live submissions."
                  : "ধন্যবাদ। আপনার " + eventType + " (" + guests + " অতিথি) পরিকল্পনাটি এই প্রিভিউতে সংরক্ষিত হয়েছে।"}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a
                  href={SITE_BRAND.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <button type="button" onClick={closeEnquiry} className="btn-outline-navy text-sm">
                  {locale === "en" ? "Back to site" : "ফিরে যান"}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {locale === "en" ? "Your name *" : "আপনার নাম *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tanvir Ahmed"
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {locale === "en" ? "Phone or WhatsApp *" : "ফোন বা হোয়াটসঅ্যাপ *"}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+8801XXXXXXXXX"
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {locale === "en" ? "Email" : "ইমেইল"}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {locale === "en" ? "Event type" : "ইভেন্টের ধরন"}
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  >
                    {OCCASIONS.map((item) => (
                      <option key={item.id} value={item.title.en}>
                        {item.title[locale]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {locale === "en" ? "Event date" : "ইভেন্টের তারিখ"}
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {locale === "en" ? "Guests" : "অতিথি সংখ্যা"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {locale === "en" ? "Budget (BDT)" : "বাজেট (BDT)"}
                  </label>
                  <input
                    type="number"
                    step={1000}
                    min={0}
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. 500000"
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  {locale === "en" ? "Message & Venue Preferences" : "বিস্তারিত ও ভেন্যু পছন্দ"}
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    locale === "en"
                      ? "Tell us about your venue preference, decor style, or menu notes..."
                      : "আপনার ভেন্যু পছন্দ, সাজসজ্জা বা মেনু সম্পর্কে লিখুন..."
                  }
                  className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2 text-xs text-navy/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newsletter}
                  onChange={(e) => setNewsletter(e.target.checked)}
                  className="mt-0.5 rounded border-card-border text-teal focus:ring-teal"
                />
                <span>
                  {locale === "en"
                    ? "Send me seasonal event ideas and offers by email."
                    : "ইমেইলে ইভেন্ট আইডিয়া ও বিশেষ অফার পাঠান।"}
                </span>
              </label>

              <button type="submit" className="btn-gold w-full py-3 text-sm">
                {locale === "en" ? "Send enquiry" : "অনুসন্ধান পাঠান"}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-navy/70 border-t border-card-border">
                <span>{locale === "en" ? "Prefer to talk?" : "সরাসরি কথা বলবেন?"}</span>
                <a href={SITE_BRAND.phoneHref} className="inline-flex items-center gap-1 font-semibold text-navy hover:text-teal">
                  <Phone className="h-3.5 w-3.5" />
                  {SITE_BRAND.phone}
                </a>
                <a
                  href={SITE_BRAND.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
