"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FolderCog,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useLocale } from "@/components/LocaleContext";
import { FEATURES } from "@/features/feature-flags";
import type {
  AdminBooking,
  AdminEnquiry,
  AdminQuotation,
  AdminTab,
  AdminToast,
  AdminVendorApp,
  AdminVenue,
  StaffUser,
} from "@/features/admin/types";
import {
  collectPendingPayments,
  computeAdminKpis,
  extractStaffUser,
  fetchAdminSnapshot,
  isStaffRole,
} from "@/features/admin/helpers";
import { AdminAuthGate } from "@/features/admin/AdminAuthGate";
import { AdminKpiStrip } from "@/features/admin/AdminKpiStrip";
import { LeadsTriageTab } from "@/features/admin/LeadsTriageTab";
import { QuoteBuilderTab } from "@/features/admin/QuoteBuilderTab";
import { BookingsVerifyTab } from "@/features/admin/BookingsVerifyTab";
import { VenuesVendorsTab } from "@/features/admin/VenuesVendorsTab";
import { CmsManagerTab } from "@/features/admin/CmsManagerTab";
import { GovernanceTab } from "@/features/admin/GovernanceTab";

type DashboardTab = AdminTab | "cms" | "governance";

export function AdminDashboard() {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<StaffUser | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>("leads");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<AdminToast | null>(null);

  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [quotations, setQuotations] = useState<AdminQuotation[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [venues, setVenues] = useState<AdminVenue[]>([]);
  const [vendors, setVendors] = useState<AdminVendorApp[]>([]);
  const [vendorsForbidden, setVendorsForbidden] = useState(false);

  const [selectedEnquiryId, setSelectedEnquiryId] = useState("");
  const [quoteGuests, setQuoteGuests] = useState(300);

  const fetchAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await fetchAdminSnapshot();
      if (snap.enquiries) {
        const list = snap.enquiries;
        setEnquiries(list);
        setSelectedEnquiryId((prev) =>
          prev && list.some((e) => e.id === prev) ? prev : (list[0]?.id ?? "")
        );
      }
      if (snap.quotations) setQuotations(snap.quotations);
      if (snap.bookings) setBookings(snap.bookings);
      if (snap.venues) setVenues(snap.venues);
      if (snap.vendors) setVendors(snap.vendors);
      if (snap.vendorsForbidden !== null) setVendorsForbidden(snap.vendorsForbidden);
    } catch {
      setToast({
        type: "error",
        text: isEn
          ? "Failed to load admin console data."
          : "অ্যাডমিন কনসোলের তথ্য লোড করা যায়নি।",
      });
    } finally {
      setLoading(false);
    }
  }, [isEn]);

  const checkSession = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch("/api/v1/me", { cache: "no-store" });
      if (res.ok) {
        const parsed = extractStaffUser((await res.json()).data);
        setUser(parsed);
        if (parsed && isStaffRole(parsed.role)) await fetchAllAdminData();
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setCheckingAuth(false);
    }
  }, [fetchAllAdminData]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const handleStaffAuthenticated = async (staffUser: StaffUser | null) => {
    if (staffUser) {
      setUser(staffUser);
      await fetchAllAdminData();
    } else {
      await checkSession();
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setEnquiries([]);
      setQuotations([]);
      setBookings([]);
      setVendors([]);
      setToast(null);
    }
  };

  const handleOpenQuoteBuilder = (enq: AdminEnquiry) => {
    setSelectedEnquiryId(enq.id);
    setQuoteGuests(enq.expectedGuests || 200);
    setActiveTab("builder");
  };

  const pendingPayments = useMemo(
    () => collectPendingPayments(bookings),
    [bookings]
  );
  const kpis = useMemo(
    () => computeAdminKpis(enquiries, quotations, bookings, pendingPayments),
    [enquiries, quotations, bookings, pendingPayments]
  );

  const pendingVendorsCount = useMemo(
    () =>
      vendors.filter(
        (v) => v.status === "SUBMITTED" || v.status === "UNDER_REVIEW"
      ).length,
    [vendors]
  );

  if (checkingAuth || !user || !isStaffRole(user.role)) {
    return (
      <AdminAuthGate
        checkingAuth={checkingAuth}
        user={user}
        isEn={isEn}
        onStaffAuthenticated={handleStaffAuthenticated}
        onNonStaffUser={setUser}
      />
    );
  }

  const tabs: Array<{
    id: DashboardTab;
    num: string;
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    badge: number;
    highlight?: boolean;
  }> = [
    {
      id: "leads",
      num: "01",
      icon: ClipboardList,
      label: isEn ? "LEAD TRIAGE" : "লিড ট্রায়াজ",
      badge: kpis.totalEnquiries,
    },
    {
      id: "builder",
      num: "02",
      icon: Calculator,
      label: isEn ? "BDT QUOTE BUILDER" : "বিডিটি কোটেশন বিল্ডার",
      badge: quotations.length,
    },
    {
      id: "bookings",
      num: "03",
      icon: CreditCard,
      label: isEn ? "BOOKINGS & VERIFY" : "বুকিং ও পেমেন্ট যাচাই",
      badge: kpis.pendingPaymentsCount || bookings.length,
      highlight: kpis.pendingPaymentsCount > 0,
    },
    {
      id: "directory",
      num: "04",
      icon: Building2,
      label: isEn ? "VENUES & VENDORS" : "ভেন্যু ও ভেন্ডর",
      badge: venues.length,
    },
    ...(FEATURES.adminCmsAndAudit
      ? [
          {
            id: "cms" as const,
            num: "05",
            icon: FolderCog,
            label: isEn ? "CMS & VENDORS" : "সিএমএস ও ভেন্ডর",
            badge: pendingVendorsCount || venues.length,
            highlight: pendingVendorsCount > 0,
          },
          {
            id: "governance" as const,
            num: "06",
            icon: UserCheck,
            label: isEn ? "GOVERNANCE & AUDIT" : "গভর্ন্যান্স ও অডিট",
            badge: bookings.length,
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#FCF6EC] text-[#27221A] pb-20">
      {/* Architectural Editorial Command Header */}
      <div className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <img
          src="/ontor-events/corporate-summit.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-20 pointer-events-none"
        />
        <div className="absolute inset-0 bg-[#27221A]/80 pointer-events-none" />

        <div className="relative z-10 section-container py-9 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2.5">
            <div className="w-[180px] border-t border-[#FCF6EC]/40 pt-2">
              <span className="ontor-h6 text-[#D2942D]">
                {isEn ? "INTERNAL OPERATIONS DESK" : "অভ্যন্তরীণ অপারেশনস ডেস্ক"}
              </span>
            </div>
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 items-center justify-center border border-[#D2942D] bg-[#D2942D] text-[#27221A]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="ontor-h3 text-[#FCF6EC]">
                    {isEn ? "Ontor Operations Command" : "অন্তর অপারেশনস কমান্ড"}
                  </h1>
                  <span className="border border-[#D2942D]/50 bg-[#D2942D]/15 px-2.5 py-0.5 ontor-h6 text-[#D2942D]">
                    {user.role}
                  </span>
                </div>
                <p className="text-xs text-[#FCF6EC]/70 mt-0.5">
                  {user.fullName} · {user.email} · Banani, Dhaka HQ
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchAllAdminData()}
              disabled={loading}
              className="btn-outline-light py-2.5 px-3.5"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              {isEn ? "SYNC" : "রিফ্রেশ"}
            </button>
            <Link href="/my" className="btn-outline-light py-2.5 px-3.5">
              {isEn ? "CLIENT PORTAL" : "ক্লায়েন্ট পোর্টাল"}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-outline-light py-2.5 px-3.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              {isEn ? "SIGN OUT" : "সাইন আউট"}
            </button>
          </div>
        </div>
      </div>

      <div className="section-container pt-8 space-y-8">
        <AdminKpiStrip kpis={kpis} isEn={isEn} />

        {toast && (
          <div
            className={`border px-5 py-3.5 text-xs flex items-center justify-between gap-3 ${
              toast.type === "success"
                ? "border-emerald-700/35 bg-emerald-50 text-emerald-950"
                : "border-rose-700/35 bg-rose-50 text-rose-950"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ontor-h6 opacity-70 hover:opacity-100 cursor-pointer"
            >
              CLOSE ×
            </button>
          </div>
        )}

        {/* Sharp Architectural Tab Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-t border-l border-[#27221A]/20">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-r border-b border-[#27221A]/20 p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-[#27221A] text-[#FCF6EC]"
                    : "bg-[#FCF6EC] text-[#27221A] hover:bg-[#F3EDE2]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`ontor-h6 ${
                      active ? "text-[#D2942D]" : "text-[#27221A]/45"
                    }`}
                  >
                    {tab.num}
                  </span>
                  <span
                    className={`ontor-h6 px-2 py-0.5 ${
                      tab.highlight && !active
                        ? "bg-[#D2942D] text-[#27221A]"
                        : active
                          ? "bg-[#D2942D] text-[#27221A]"
                          : "bg-[#F3EDE2] text-[#27221A]/75"
                    }`}
                  >
                    {tab.badge}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 ontor-h6">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Tab Workspace (scoped sharp editorial styling via CSS utilities + component styles) */}
        <div className="[&_table]:border-collapse [&_.rounded-2xl]:rounded-none [&_.rounded-xl]:rounded-none [&_.rounded-lg]:rounded-none [&_.rounded-full]:rounded-none [&_.bg-white]:bg-[#FCF6EC]">
          {activeTab === "leads" && (
            <LeadsTriageTab
              enquiries={enquiries}
              isEn={isEn}
              onStatusUpdated={(id, status) =>
                setEnquiries((prev) =>
                  prev.map((e) => (e.id === id ? { ...e, status } : e))
                )
              }
              onOpenQuoteBuilder={handleOpenQuoteBuilder}
              onNotify={setToast}
            />
          )}
          {activeTab === "builder" && (
            <QuoteBuilderTab
              enquiries={enquiries}
              quotations={quotations}
              selectedEnquiryId={selectedEnquiryId}
              quoteGuests={quoteGuests}
              isEn={isEn}
              onSelectEnquiry={(id, guests) => {
                setSelectedEnquiryId(id);
                if (guests) setQuoteGuests(guests);
              }}
              onQuoteGuestsChange={setQuoteGuests}
              onQuotationCreated={fetchAllAdminData}
              onNotify={setToast}
            />
          )}
          {activeTab === "bookings" && (
            <BookingsVerifyTab
              bookings={bookings}
              pendingPayments={pendingPayments}
              userRole={user.role}
              isEn={isEn}
              onPaymentVerified={fetchAllAdminData}
              onNotify={setToast}
            />
          )}
          {activeTab === "directory" && (
            <VenuesVendorsTab
              venues={venues}
              vendors={vendors}
              vendorsForbidden={vendorsForbidden}
              isEn={isEn}
            />
          )}
          {activeTab === "cms" && FEATURES.adminCmsAndAudit && (
            <CmsManagerTab
              userRole={user.role}
              isEn={isEn}
              onDataChanged={fetchAllAdminData}
              onNotify={setToast}
            />
          )}
          {activeTab === "governance" && FEATURES.adminCmsAndAudit && (
            <GovernanceTab
              currentUserId={user.id}
              userRole={user.role}
              bookings={bookings}
              isEn={isEn}
              onNotify={setToast}
            />
          )}
        </div>
      </div>
    </div>
  );
}
