"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileClock, Loader2, RefreshCw } from "lucide-react";
import type { AdminToast } from "../types";
import { extractList } from "../helpers";

export interface AuditLogRow {
  id: string;
  actorId?: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface AuditLogsSectionProps {
  canAdmin: boolean;
  isEn: boolean;
  onNotify: (toast: AdminToast) => void;
  refreshKey?: number;
}

const AUDIT_ENTITIES = ["ALL", "VENUE", "VENDOR", "USER", "PAYMENT"] as const;
export type AuditEntityFilter = (typeof AUDIT_ENTITIES)[number];

function formatDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function entityBadgeClass(entityType: string): string {
  switch (entityType.toUpperCase()) {
    case "VENUE":
      return "border-teal/30 bg-teal/10 text-teal";
    case "VENDOR":
      return "border-indigo-200 bg-indigo-50 text-indigo-800";
    case "USER":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "PAYMENT":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

export function AuditLogsSection({
  canAdmin,
  isEn,
  onNotify,
  refreshKey = 0,
}: AuditLogsSectionProps) {
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [entityFilter, setEntityFilter] = useState<AuditEntityFilter>("ALL");
  const [loadingLogs, setLoadingLogs] = useState(false);

  const fetchAuditLogs = useCallback(
    async (filterEntity: AuditEntityFilter) => {
      if (!canAdmin) return;
      setLoadingLogs(true);
      try {
        const params = new URLSearchParams({ limit: "50" });
        if (filterEntity !== "ALL") {
          params.set("entityType", filterEntity);
        }
        const res = await fetch(
          `/api/v1/admin/audit-logs?${params.toString()}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const json = await res.json();
          setAuditLogs(extractList<AuditLogRow>(json.data, "logs"));
        }
      } catch {
        onNotify({
          type: "error",
          text: isEn
            ? "Failed to load audit logs."
            : "অডিট লগ লোড করা যায়নি।",
        });
      } finally {
        setLoadingLogs(false);
      }
    },
    [canAdmin, isEn, onNotify]
  );

  useEffect(() => {
    void fetchAuditLogs(entityFilter);
  }, [entityFilter, fetchAuditLogs, refreshKey]);

  return (
    <section className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
      <div className="border-b border-card-border px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-navy flex items-center gap-2">
            <FileClock className="h-5 w-5 text-teal" />
            {isEn ? "Immutable Audit Logs" : "অপরিবর্তনীয় অডিট লগ"}
          </h2>
          <p className="text-xs text-navy/65">
            {isEn
              ? "Chronological record of admin venue edits, vendor reviews, role updates, and payment actions."
              : "ভেন্যু, ভেন্ডর, রোল ও পেমেন্ট সংক্রান্ত সকল অ্যাডমিন কার্যক্রমের রেকর্ড।"}
          </p>
        </div>

        {canAdmin && (
          <div className="flex flex-wrap items-center gap-1.5">
            {AUDIT_ENTITIES.map((entity) => (
              <button
                key={entity}
                type="button"
                onClick={() => setEntityFilter(entity)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  entityFilter === entity
                    ? "bg-navy text-white"
                    : "bg-ivory text-navy/75 hover:text-navy"
                }`}
              >
                {entity}
              </button>
            ))}
            <button
              type="button"
              onClick={() => void fetchAuditLogs(entityFilter)}
              disabled={loadingLogs}
              className="inline-flex items-center gap-1 rounded-lg border border-card-border bg-white px-2.5 py-1.5 text-[11px] font-semibold text-navy hover:border-teal transition cursor-pointer"
            >
              <RefreshCw
                className={`h-3 w-3 ${loadingLogs ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        )}
      </div>

      {!canAdmin ? (
        <div className="p-6 text-center text-xs text-navy/70">
          {isEn
            ? "ADMIN or SUPER_ADMIN role required to inspect audit logs."
            : "অডিট লগ দেখার জন্য ADMIN অনুমতি প্রয়োজন।"}
        </div>
      ) : loadingLogs ? (
        <div className="p-8 text-center text-xs text-navy/60 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-teal" />
          {isEn ? "Loading audit trail..." : "অডিট লগ লোড হচ্ছে..."}
        </div>
      ) : auditLogs.length === 0 ? (
        <div className="p-8 text-center text-xs text-navy/60">
          {isEn
            ? "No audit entries recorded for this filter."
            : "এই ফিল্টারে কোনো অডিট এন্ট্রি নেই।"}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
              <tr>
                <th className="px-5 py-3">{isEn ? "Time" : "সময়"}</th>
                <th className="px-5 py-3">{isEn ? "Actor" : "সম্পাদনকারী"}</th>
                <th className="px-5 py-3">{isEn ? "Entity" : "ধরন"}</th>
                <th className="px-5 py-3">{isEn ? "Action" : "কার্যক্রম"}</th>
                <th className="px-5 py-3">{isEn ? "Summary" : "বিবরণ"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-ivory/40">
                  <td className="px-5 py-3 whitespace-nowrap text-navy/70">
                    {formatDateTime(log.createdAt)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="font-semibold text-navy">
                      {log.actorEmail}
                    </div>
                    <div className="text-[10px] font-bold uppercase text-navy/55">
                      {log.actorRole}
                    </div>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${entityBadgeClass(
                        log.entityType
                      )}`}
                    >
                      {log.entityType}
                    </span>
                    <div className="mt-0.5 text-[10px] font-mono text-navy/55">
                      {log.entityId}
                    </div>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap font-mono text-[11px] font-semibold text-navy">
                    {log.action}
                  </td>
                  <td className="px-5 py-3 text-navy/85 max-w-md">
                    {log.summary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
