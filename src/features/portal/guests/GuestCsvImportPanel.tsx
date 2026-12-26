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
      className="border border-[#27221A] bg-[#FCF6EC] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="ontor-h5 text-[#27221A] flex items-center gap-2">
            <Upload className="h-4 w-4 text-[#D2942D]" />
            {isEn
              ? "BULK IMPORT GUESTS VIA CSV (UP TO 2,000 ROWS)"
              : "সিএসভি দিয়ে একসাথে অতিথি ইমপোর্ট (সর্বোচ্চ ২,০০০ সারি)"}
          </h3>
          <p className="mt-1 text-xs text-[#27221A]/70">
            {isEn
              ? "Upload a .csv file or paste CSV rows below. Supported headers: fullName, phone, email, whatsapp, tableNo, dietaryNotes, rsvpStatus."
              : "একটি .csv ফাইল আপলোড করুন অথবা নিচে পেস্ট করুন। কলাম: fullName, phone, email, whatsapp, tableNo, dietaryNotes, rsvpStatus।"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSampleCsv}
            className="inline-flex items-center gap-1.5 border border-[#27221A]/25 bg-[#F3EDE2] px-3 py-1.5 ontor-h6 text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? "SAMPLE CSV" : "নমুনা সিএসভি"}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#27221A]/25 p-1.5 text-[#27221A]/70 hover:bg-[#27221A] hover:text-[#FCF6EC] cursor-pointer"
            aria-label={isEn ? "Close import panel" : "বন্ধ করুন"}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 border border-dashed border-[#27221A]/40 bg-[#F3EDE2] px-4 py-2 ontor-h6 text-[#27221A] hover:border-[#27221A] cursor-pointer">
          <Upload className="h-3.5 w-3.5 text-[#D2942D]" />
          <span>{isEn ? "CHOOSE .CSV FILE" : ".csv ফাইল নির্বাচন করুন"}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleCsvFileChange}
            className="hidden"
          />
        </label>
        {csvFileName && (
          <span className="text-xs font-semibold text-[#D2942D]">{csvFileName}</span>
        )}
      </div>

      <textarea
        rows={5}
        value={csvText}
        onChange={(e) => setCsvText(e.target.value)}
        placeholder={SAMPLE_CSV_CONTENT}
        className="w-full border border-[#27221A]/25 bg-[#F3EDE2]/50 px-3.5 py-2.5 font-mono text-xs text-[#27221A] placeholder:text-[#27221A]/40 focus:border-[#27221A] focus:bg-[#FCF6EC] focus:outline-none"
      />

      {importSummary && (
        <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-3.5 text-xs space-y-2">
          <p className="font-semibold text-[#27221A]">
            {isEn
              ? `Imported ${importSummary.importedCount} guest(s).`
              : `${importSummary.importedCount} জন অতিথি ইমপোর্ট হয়েছে।`}
            {importSummary.truncated && (
              <span className="ml-2 text-[#B37D23]">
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
          className="btn-outline-navy py-2 px-3.5"
        >
          {isEn ? "CLEAR" : "মুছুন"}
        </button>
        <button
          type="submit"
          disabled={importingCsv || !csvText.trim()}
          className="btn-gold py-2 px-5 disabled:opacity-60"
        >
          {importingCsv ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          <span>
            {importingCsv
              ? isEn
                ? "IMPORTING..."
                : "ইমপোর্ট হচ্ছে..."
              : isEn
                ? "IMPORT GUESTS"
                : "অতিথি ইমপোর্ট করুন"}
          </span>
        </button>
      </div>
    </form>
  );
}
