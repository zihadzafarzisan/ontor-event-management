"use client";

import React, { useRef, useState } from "react";
import { Download, Loader2, Upload, X } from "lucide-react";
import { portalFetchJson } from "../helpers";
import type { PortalGuest, PortalLocale } from "../types";

type GuestImportRecord = PortalGuest & {
  rsvpToken?: string | null;
  checkedInAt?: string | null;
};

interface BulkImportApiData {
  importedCount: number;
  errors: Array<{ row: number; message: string }>;
  guests: GuestImportRecord[];
  truncated?: boolean;
}

interface GuestCsvImportPanelProps {
  bookingId: string;
  locale: PortalLocale;
  onNotify: (type: "success" | "error", text: string) => void;
  onClearNotice: () => void;
  onImported: (bookingId: string) => Promise<void>;
  onClose: () => void;
}

const SAMPLE_CSV_CONTENT = [
  "fullName,phone,email,tableNo,dietaryNotes,rsvpStatus",
  '"Dr. Mahfuzur Rahman",+8801711001122,mahfuz.rahman@example.com,VIP-1,"Diabetic-friendly dessert, no sugar",ATTENDING',
  '"Farhana Islam",+8801819334455,farhana.islam@example.com,VIP-1,"Vegetarian main",INVITED',
  '"Nafis Chowdhury",+8801912556677,nafis.c@example.com,T-04,"No shellfish",MAYBE',
].join("\r\n");

export function GuestCsvImportPanel({
  bookingId,
  locale,
  onNotify,
  onClearNotice,
  onImported,
  onClose,
}: GuestCsvImportPanelProps) {
  const isEn = locale === "en";

  const [csvText, setCsvText] = useState("");
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [importingCsv, setImportingCsv] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    importedCount: number;
    errors: Array<{ row: number; message: string }>;
    truncated?: boolean;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDownloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ontor-guests-sample.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCsvFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setCsvText(text);
      setCsvFileName(file.name);
      setImportSummary(null);
    } catch {
      onNotify(
        "error",
        isEn ? "Could not read CSV file." : "সিএসভি ফাইল পড়া যায়নি।"
      );
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId || !csvText.trim()) return;

    setImportingCsv(true);
    setImportSummary(null);
    onClearNotice();

    try {
      const res = await portalFetchJson<BulkImportApiData>(
        `/api/v1/bookings/${bookingId}/guests/import`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ csvText }),
        }
      );

      if (!res.ok || !res.data) {
        onNotify(
          "error",
          res.error?.message ||
            (isEn
              ? "CSV import failed. Please check the format."
              : "সিএসভি ইমপোর্ট ব্যর্থ হয়েছে। ফরম্যাট যাচাই করুন।")
        );
        return;
      }

      setImportSummary({
        importedCount: res.data.importedCount,
        errors: res.data.errors ?? [],
        truncated: res.data.truncated,
      });

      onNotify(
        "success",
        isEn
          ? `Imported ${res.data.importedCount} guest(s) into the roster.`
          : `${res.data.importedCount} জন অতিথি সফলভাবে ইমপোর্ট হয়েছে।`
      );

      setCsvText("");
      setCsvFileName(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      await onImported(bookingId);
    } catch {
      onNotify(
        "error",
        isEn
          ? "Network error while importing CSV."
          : "সিএসভি ইমপোর্ট করার সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setImportingCsv(false);
    }
  };

  return (
    <form
      onSubmit={handleBulkImport}
      className="rounded-2xl border-2 border-teal/30 bg-white p-5 shadow-sm space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-navy flex items-center gap-2">
            <Upload className="h-4 w-4 text-teal" />
            {isEn
              ? "Bulk Import Guests via CSV (Up to 2,000 rows)"
              : "সিএসভি দিয়ে একসাথে অতিথি ইমপোর্ট (সর্বোচ্চ ২,০০০ সারি)"}
          </h3>
          <p className="mt-0.5 text-xs text-navy/65">
            {isEn
              ? "Upload a .csv file or paste CSV rows below. Supported headers: fullName, phone, email, whatsapp, tableNo, dietaryNotes, rsvpStatus."
              : "একটি .csv ফাইল আপলোড করুন অথবা নিচে পেস্ট করুন। কলাম: fullName, phone, email, whatsapp, tableNo, dietaryNotes, rsvpStatus।"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSampleCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-card-border bg-ivory px-3 py-1.5 text-xs font-semibold text-navy transition hover:border-teal hover:text-teal cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? "Sample CSV" : "নমুনা সিএসভি"}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-navy/50 hover:bg-ivory hover:text-navy cursor-pointer"
            aria-label={isEn ? "Close import panel" : "বন্ধ করুন"}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded-lg border border-dashed border-teal/50 bg-ivory/70 px-3.5 py-2 text-xs font-semibold text-navy hover:bg-ivory cursor-pointer">
          <Upload className="h-3.5 w-3.5 text-teal" />
          <span>{isEn ? "Choose .csv File" : ".csv ফাইল নির্বাচন করুন"}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleCsvFileChange}
            className="hidden"
          />
        </label>
        {csvFileName && (
          <span className="text-xs font-medium text-teal">{csvFileName}</span>
        )}
      </div>

      <textarea
        rows={5}
        value={csvText}
        onChange={(e) => setCsvText(e.target.value)}
        placeholder={SAMPLE_CSV_CONTENT}
        className="w-full rounded-xl border border-card-border bg-ivory/40 px-3.5 py-2.5 font-mono text-xs text-navy placeholder:text-navy/40 focus:border-teal focus:bg-white focus:outline-none"
      />

      {importSummary && (
        <div className="rounded-xl border border-card-border bg-ivory/70 p-3.5 text-xs space-y-2">
          <p className="font-semibold text-navy">
            {isEn
              ? `Imported ${importSummary.importedCount} guest(s).`
              : `${importSummary.importedCount} জন অতিথি ইমপোর্ট হয়েছে।`}
            {importSummary.truncated && (
              <span className="ml-2 text-amber-800">
                {isEn
                  ? "(Input exceeded 2,000 rows and was truncated.)"
                  : "(২,০০০ সারির বেশি হওয়ায় বাকিগুলো বাদ পড়েছে।)"}
              </span>
            )}
          </p>
          {importSummary.errors.length > 0 && (
            <div className="space-y-1 text-rose-800">
              <p className="font-semibold">
                {isEn
                  ? `Skipped ${importSummary.errors.length} row(s) with errors:`
                  : `ত্রুটির কারণে ${importSummary.errors.length}টি সারি বাদ পড়েছে:`}
              </p>
              <ul className="list-disc pl-4 space-y-0.5 max-h-28 overflow-y-auto">
                {importSummary.errors.slice(0, 10).map((err, idx) => (
                  <li key={`${err.row}-${idx}`}>
                    Row {err.row}: {err.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setCsvText("");
            setCsvFileName(null);
            setImportSummary(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
          className="rounded-lg border border-card-border px-3.5 py-2 text-xs font-semibold text-navy/70 hover:text-navy cursor-pointer"
        >
          {isEn ? "Clear" : "মুছুন"}
        </button>
        <button
          type="submit"
          disabled={importingCsv || !csvText.trim()}
          className="btn-gold py-2 px-5 text-xs disabled:opacity-60"
        >
          {importingCsv ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          <span>
            {importingCsv
              ? isEn
                ? "Importing..."
                : "ইমপোর্ট হচ্ছে..."
              : isEn
                ? "Import Guests"
                : "অতিথি ইমপোর্ট করুন"}
          </span>
        </button>
      </div>
    </form>
  );
}
