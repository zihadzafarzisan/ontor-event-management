"use client";

import React, { useMemo, useState } from "react";
import { FileText, Loader2, Plus, Trash2 } from "lucide-react";
import {
  QUOTE_CATEGORIES,
  type AdminEnquiry,
  type AdminQuotation,
  type AdminToast,
  type ApiErrorPayload,
  type DiscountType,
  type PricingUnit,
  type QuoteLineDraft,
  type QuotePresetKey,
} from "./types";
import {
  buildQuotePreset,
  calculateLiveQuotation,
  createDefaultLines,
  formatBdt,
  formatDate,
  formatLabel,
  getDefaultValidUntil,
  statusPillClass,
} from "./helpers";

interface QuoteBuilderTabProps {
  enquiries: AdminEnquiry[];
  quotations: AdminQuotation[];
  selectedEnquiryId: string;
  quoteGuests: number;
  isEn: boolean;
  onSelectEnquiry: (enquiryId: string, expectedGuests?: number) => void;
  onQuoteGuestsChange: (guests: number) => void;
  onQuotationCreated: () => Promise<void>;
  onNotify: (toast: AdminToast | null) => void;
}

export function QuoteBuilderTab({
  enquiries,
  quotations,
  selectedEnquiryId,
  quoteGuests,
  isEn,
  onSelectEnquiry,
  onQuoteGuestsChange,
  onQuotationCreated,
  onNotify,
}: QuoteBuilderTabProps) {
  const [quoteItems, setQuoteItems] = useState<QuoteLineDraft[]>(
    createDefaultLines
  );
  const [discountType, setDiscountType] = useState<DiscountType>("NONE");
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [serviceChargePercent, setServiceChargePercent] = useState<number>(10);
  const [vatPercent, setVatPercent] = useState<number>(15);
  const [advancePercent, setAdvancePercent] = useState<number>(30);
  const [validUntil, setValidUntil] = useState<string>(getDefaultValidUntil);
  const [termsNotes, setTermsNotes] = useState<string>(
    "30% advance confirms date and vendor allocation. Remaining balance due 7 days before the event."
  );
  const [submittingQuote, setSubmittingQuote] = useState(false);

  const liveCalc = useMemo(
    () =>
      calculateLiveQuotation({
        guestCount: quoteGuests,
        items: quoteItems,
        discountType,
        discountValue,
        serviceChargePercent,
        vatPercent,
        advancePercent,
      }),
    [
      quoteGuests,
      quoteItems,
      discountType,
      discountValue,
      serviceChargePercent,
      vatPercent,
      advancePercent,
    ]
  );

  const addQuoteLine = () => {
    setQuoteItems((prev) => [
      ...prev,
      {
        uid: `line-${Date.now()}-${prev.length}`,
        category: "OTHER",
        titleEn: "",
        titleBn: "",
        pricingUnit: "FIXED",
        quantity: 1,
        unitPriceBdt: 0,
        isOptional: false,
      },
    ]);
  };

  const updateQuoteLine = <K extends keyof QuoteLineDraft>(
    uid: string,
    field: K,
    value: QuoteLineDraft[K]
  ) => {
    setQuoteItems((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, [field]: value } : item))
    );
  };

  const removeQuoteLine = (uid: string) => {
    setQuoteItems((prev) =>
      prev.length > 1 ? prev.filter((item) => item.uid !== uid) : prev
    );
  };

  const applyPreset = (preset: QuotePresetKey) => {
    const config = buildQuotePreset(preset);
    setQuoteItems(config.items);
    setDiscountType(config.discountType);
    setDiscountValue(config.discountValue);
    setServiceChargePercent(config.serviceChargePercent);
    setVatPercent(config.vatPercent);
    setAdvancePercent(config.advancePercent);
  };

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiryId) {
      onNotify({
        type: "error",
        text: isEn
          ? "Please select an enquiry first."
          : "অনুগ্রহ করে আগে একটি অনুসন্ধান নির্বাচন করুন।",
      });
      return;
    }

    const cleanedItems = quoteItems
      .filter((i) => i.titleEn.trim().length > 0)
      .map((i) => ({
        category: i.category,
        titleEn: i.titleEn.trim(),
        titleBn: i.titleBn.trim() || undefined,
        pricingUnit: i.pricingUnit,
        quantity: Math.max(1, Math.round(i.quantity || 1)),
        unitPriceBdt: Math.max(0, Math.round(i.unitPriceBdt || 0)),
        isOptional: Boolean(i.isOptional),
      }));

    if (cleanedItems.length === 0) {
      onNotify({
        type: "error",
        text: isEn
          ? "Add at least one line item with a title."
          : "কমপক্ষে একটি আইটেম যুক্ত করুন।",
      });
      return;
    }

    setSubmittingQuote(true);
    onNotify(null);
    try {
      const res = await fetch("/api/v1/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryId: selectedEnquiryId,
          guestCount: Math.max(1, Math.round(quoteGuests || 1)),
          discountType,
          discountValue: Math.max(0, Math.round(discountValue || 0)),
          serviceChargePercent: Math.max(0, serviceChargePercent || 0),
          vatPercent: Math.max(0, vatPercent || 0),
          advancePercent: Math.min(100, Math.max(0, advancePercent || 0)),
          validUntil: validUntil
            ? new Date(`${validUntil}T17:59:59.000Z`).toISOString()
            : undefined,
          termsNotes: termsNotes.trim() || undefined,
          items: cleanedItems,
        }),
      });
      const json = (await res.json()) as {
        data?: AdminQuotation;
      } & ApiErrorPayload;

      if (!res.ok) {
        onNotify({
          type: "error",
          text:
            json.error?.message ||
            (isEn
              ? "Could not issue quotation. Check input values."
              : "কোটেশন তৈরি করা যায়নি। তথ্য যাচাই করুন।"),
        });
        return;
      }

      onNotify({
        type: "success",
        text: isEn
          ? `Quotation ${json.data?.quoteNumber ?? ""} issued (${formatBdt(
              json.data?.grandTotalBdt ?? liveCalc.grandTotalBdt
            )}) and linked enquiry marked QUOTED!`
          : `কোটেশন ${json.data?.quoteNumber ?? ""} সফলভাবে ইস্যু হয়েছে!`,
      });
      await onQuotationCreated();
    } catch {
      onNotify({
        type: "error",
        text: isEn
          ? "Network error creating quotation."
          : "কোটেশন তৈরিতে নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setSubmittingQuote(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreateQuotation}
        className="grid gap-6 lg:grid-cols-12 items-start"
      >
        {/* Builder Main Panel */}
        <div className="lg:col-span-8 rounded-2xl border border-card-border bg-white p-5 md:p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card-border pb-4">
            <div>
              <h2 className="text-lg font-bold text-navy">
                {isEn
                  ? "Interactive BDT Quotation Builder"
                  : "ইন্টারেক্টিভ বিডিটি কোটেশন বিল্ডার"}
              </h2>
              <p className="text-xs text-navy/65">
                {isEn
                  ? "Build itemised BDT line items; server validates and calculates final integer BDT totals."
                  : "বিস্তারিত বিডিটি আইটেম যুক্ত করুন ও লাইভ হিসাব দেখুন।"}
              </p>
            </div>

            {/* Quick Package Presets */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset("wedding")}
                className="rounded-lg border border-card-border bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-navy hover:border-gold cursor-pointer"
              >
                Wedding Preset
              </button>
              <button
                type="button"
                onClick={() => applyPreset("corporate")}
                className="rounded-lg border border-card-border bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-navy hover:border-gold cursor-pointer"
              >
                Corporate Preset
              </button>
              <button
                type="button"
                onClick={() => applyPreset("birthday")}
                className="rounded-lg border border-card-border bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-navy hover:border-gold cursor-pointer"
              >
                Birthday Preset
              </button>
            </div>
          </div>

          {/* Enquiry & Guest Count */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-navy mb-1">
                {isEn ? "Target Enquiry" : "নির্বাচিত অনুসন্ধান"} *
              </label>
              <select
                required
                value={selectedEnquiryId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  const match = enquiries.find((en) => en.id === nextId);
                  onSelectEnquiry(nextId, match?.expectedGuests);
                }}
                className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs font-medium text-navy focus:border-teal focus:outline-none"
              >
                <option value="">
                  {isEn ? "Select an enquiry" : "একটি অনুসন্ধান বাছাই করুন"}
                </option>
                {enquiries.map((enq) => (
                  <option key={enq.id} value={enq.id}>
                    {enq.referenceCode} · {enq.contactName} (
                    {enq.eventType ||
                      enq.occasionLabel ||
                      enq.occasionSlug ||
                      "Event"}
                    , {enq.expectedGuests} guests)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                {isEn ? "Quoted Guest Count" : "অতিথি সংখ্যা"} *
              </label>
              <input
                type="number"
                min={1}
                max={100000}
                required
                value={quoteGuests}
                onChange={(e) => onQuoteGuestsChange(Number(e.target.value))}
                className="w-full rounded-lg border border-card-border px-3 py-2 text-xs font-mono text-navy focus:border-teal focus:outline-none"
              />
            </div>
          </div>

          {/* Dynamic Line Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy/70">
                {isEn ? "Itemised Line Items" : "বিস্তারিত খাতসমূহ"}
              </h3>
              <button
                type="button"
                onClick={addQuoteLine}
                className="inline-flex items-center gap-1 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                {isEn ? "Add Line Item" : "নতুন আইটেম"}
              </button>
            </div>

            <div className="space-y-3">
              {liveCalc.computedLines.map((item, idx) => (
                <div
                  key={item.uid}
                  className="rounded-xl border border-card-border bg-ivory/60 p-3.5 space-y-3"
                >
                  <div className="grid gap-2.5 sm:grid-cols-12">
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                        Category
                      </label>
                      <select
                        value={item.category}
                        onChange={(e) =>
                          updateQuoteLine(item.uid, "category", e.target.value)
                        }
                        className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                      >
                        {QUOTE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {formatLabel(cat)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-5">
                      <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                        Item Title (EN) *
                      </label>
                      <input
                        type="text"
                        required
                        value={item.titleEn}
                        onChange={(e) =>
                          updateQuoteLine(item.uid, "titleEn", e.target.value)
                        }
                        placeholder={`Line item #${idx + 1}`}
                        className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                        Title (BN optional)
                      </label>
                      <input
                        type="text"
                        value={item.titleBn}
                        onChange={(e) =>
                          updateQuoteLine(item.uid, "titleBn", e.target.value)
                        }
                        placeholder="বাংলা শিরোনাম (ঐচ্ছিক)"
                        className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-12 items-end">
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                        Pricing Unit
                      </label>
                      <select
                        value={item.pricingUnit}
                        onChange={(e) =>
                          updateQuoteLine(
                            item.uid,
                            "pricingUnit",
                            e.target.value as PricingUnit
                          )
                        }
                        className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                      >
                        <option value="FIXED">FIXED</option>
                        <option value="PER_GUEST">PER_GUEST</option>
                        <option value="PER_DAY">PER_DAY</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                        Qty
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuoteLine(
                            item.uid,
                            "quantity",
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy focus:border-teal focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                        Unit Price (BDT)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={item.unitPriceBdt}
                        onChange={(e) =>
                          updateQuoteLine(
                            item.uid,
                            "unitPriceBdt",
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy focus:border-teal focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-4 flex items-center justify-between gap-2 pb-1">
                      <label className="inline-flex items-center gap-1.5 text-xs text-navy/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.isOptional}
                          onChange={(e) =>
                            updateQuoteLine(
                              item.uid,
                              "isOptional",
                              e.target.checked
                            )
                          }
                          className="rounded border-card-border accent-teal"
                        />
                        <span>Optional</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-navy">
                          {formatBdt(item.lineTotalBdt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeQuoteLine(item.uid)}
                          disabled={quoteItems.length <= 1}
                          className="rounded p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                          title="Remove line item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Discount / Service / VAT / Advance / Validity */}
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6 border-t border-card-border pt-4">
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-semibold text-navy mb-1">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) =>
                  setDiscountType(e.target.value as DiscountType)
                }
                className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
              >
                <option value="NONE">None</option>
                <option value="FLAT_BDT">Flat BDT</option>
                <option value="PERCENT">Percent (%)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-navy mb-1">
                Discount Val
              </label>
              <input
                type="number"
                min={0}
                disabled={discountType === "NONE"}
                value={discountValue}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy disabled:bg-ivory"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-navy mb-1">
                Service %
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={serviceChargePercent}
                onChange={(e) =>
                  setServiceChargePercent(Number(e.target.value))
                }
                className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-navy mb-1">
                VAT %
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={vatPercent}
                onChange={(e) => setVatPercent(Number(e.target.value))}
                className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-navy mb-1">
                Advance %
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={advancePercent}
                onChange={(e) => setAdvancePercent(Number(e.target.value))}
                className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold text-navy mb-1">
                Valid Until
              </label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-navy mb-1">
                Terms & Notes
              </label>
              <input
                type="text"
                value={termsNotes}
                onChange={(e) => setTermsNotes(e.target.value)}
                className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy"
              />
            </div>
          </div>
        </div>

        {/* Live BDT Financial Summary Sidebar */}
        <div className="lg:col-span-4 rounded-2xl bg-navy p-6 text-white shadow-xl space-y-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-white/15 pb-3">
            <h3 className="text-base font-bold text-gold">
              {isEn ? "Live BDT Preview" : "লাইভ বিডিটি প্রিভিউ"}
            </h3>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-mono">
              {Math.max(1, quoteGuests)} guests
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between text-white/80">
              <span>Subtotal (Mandatory)</span>
              <span className="font-mono font-semibold text-white">
                {formatBdt(liveCalc.subtotalBdt)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-300">
              <span>Discount</span>
              <span className="font-mono font-semibold">
                -{formatBdt(liveCalc.discountBdt)}
              </span>
            </div>
            <div className="flex justify-between text-white/80">
              <span>Service Charge ({serviceChargePercent}%)</span>
              <span className="font-mono font-semibold text-white">
                {formatBdt(liveCalc.serviceChargeBdt)}
              </span>
            </div>
            <div className="flex justify-between text-white/80">
              <span>VAT ({vatPercent}%)</span>
              <span className="font-mono font-semibold text-white">
                {formatBdt(liveCalc.vatBdt)}
              </span>
            </div>
            <div className="border-t border-white/20 pt-3 flex justify-between text-base font-bold">
              <span>Grand Total</span>
              <span className="font-mono text-gold">
                {formatBdt(liveCalc.grandTotalBdt)}
              </span>
            </div>
            <div className="rounded-xl bg-teal/30 border border-teal/50 p-3 space-y-1">
              <div className="flex justify-between font-semibold text-white">
                <span>Advance Required ({advancePercent}%)</span>
                <span className="font-mono text-gold">
                  {formatBdt(liveCalc.advanceRequiredBdt)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-white/75">
                <span>Remaining Balance</span>
                <span className="font-mono">
                  {formatBdt(liveCalc.balanceDueBdt)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingQuote || !selectedEnquiryId}
            className="btn-gold w-full py-3 text-sm disabled:opacity-50"
          >
            {submittingQuote ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            {isEn ? "Issue BDT Quotation" : "বিডিটি কোটেশন ইস্যু করুন"}
          </button>
        </div>
      </form>

      {/* Recent Issued Quotations Table */}
      <div className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
        <div className="border-b border-card-border px-5 py-3.5">
          <h3 className="text-sm font-bold text-navy">
            {isEn ? "Issued Quotations" : "ইস্যুকৃত কোটেশনসমূহ"} (
            {quotations.length})
          </h3>
        </div>
        {quotations.length === 0 ? (
          <div className="p-6 text-center text-xs text-navy/60">
            {isEn ? "No quotations issued yet." : "কোনো কোটেশন নেই।"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
                <tr>
                  <th className="px-5 py-3">Quote #</th>
                  <th className="px-5 py-3">Guests</th>
                  <th className="px-5 py-3 text-right">Grand Total</th>
                  <th className="px-5 py-3 text-right">Advance</th>
                  <th className="px-5 py-3">Valid Until</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {quotations.map((q) => (
                  <tr key={q.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3 font-mono font-bold text-navy">
                      {q.quoteNumber}
                    </td>
                    <td className="px-5 py-3">{q.guestCount}</td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-navy">
                      {formatBdt(q.grandTotalBdt)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-teal font-semibold">
                      {formatBdt(q.advanceRequiredBdt)}
                    </td>
                    <td className="px-5 py-3">{formatDate(q.validUntil)}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusPillClass(
                          q.status
                        )}`}
                      >
                        {formatLabel(q.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
