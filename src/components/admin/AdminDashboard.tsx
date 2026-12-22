"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle, Building2, Calculator, CheckCircle2, ClipboardList,
  CreditCard, FolderCog, LogOut, RefreshCw, ShieldCheck, UserCheck,
} from "lucide-react";
import { useLocale } from "@/components/LocaleContext";
import { FEATURES } from "@/features/feature-flags";
import type {
  AdminBooking, AdminEnquiry, AdminQuotation, AdminTab, AdminToast,
  AdminVendorApp, AdminVenue, StaffUser,
} from "@/features/admin/types";
import {
  collectPendingPayments, computeAdminKpis, extractStaffUser,
  fetchAdminSnapshot, isStaffRole,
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
          prev && list.some((e) => e.id === prev) ? prev : list[0]?.id ?? ""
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

  const pendingPayments = useMemo(() => collectPendingPayments(bookings), [bookings]);
  const kpis = useMemo(
    () => computeAdminKpis(enquiries, quotations, bookings, pendingPayments),
    [enquiries, quotations, bookings, pendingPayments]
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

  const pendingVendorsCount = useMemo(
    () =>
      vendors.filter(
        (v) => v.status === "SUBMITTED" || v.status === "UNDER_REVIEW"
      ).length,
    [vendors]
  );

  const tabs: Array<{
    id: DashboardTab;
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    badge: number;
    highlight?: boolean;
  }> = [
    { id: "leads", icon: ClipboardList, label: isEn ? "Lead Triage" : "লিড ট্রায়াজ", badge: kpis.totalEnquiries },
    { id: "builder", icon: Calculator, label: isEn ? "BDT Quotation Builder" : "বিডিটি কোটেশন বিল্ডার", badge: quotations.length },
    {
      id: "bookings", icon: CreditCard,
      label: isEn ? "Bookings & Payment Verification" : "বুকিং ও পেমেন্ট যাচাই",
      badge: kpis.pendingPaymentsCount || bookings.length,
      highlight: kpis.pendingPaymentsCount > 0,
    },
    { id: "directory", icon: Building2, label: isEn ? "Venues & Vendors" : "ভেন্যু ও ভেন্ডর", badge: venues.length },
    ...(FEATURES.adminCmsAndAudit
      ? [
          {
            id: "cms" as const,
            icon: FolderCog,
            label: isEn ? "CMS & Vendors" : "সিএমএস ও ভেন্ডর",
            badge: pendingVendorsCount || venues.length,
            highlight: pendingVendorsCount > 0,
          },
          {
            id: "governance" as const,
            icon: UserCheck,
            label: isEn ? "Governance & Audit" : "গভর্ন্যান্স ও অডিট",
            badge: bookings.length,
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-ivory pb-16">
      <div className="bg-navy text-white border-b border-navy-light">
        <div className="section-container py-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-navy shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-white">
                  {isEn ? "Ontor Operations Command" : "অন্তর অপারেশনস কমান্ড"}
                </h1>
                <span className="rounded-full bg-gold/20 border border-gold/40 px-2.5 py-0.5 text-[10px] font-bold uppercase text-gold">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-white/75">
                {user.fullName} · {user.email} · Banani, Dhaka HQ
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={() => void fetchAllAdminData()} disabled={loading} className="btn-outline-light py-2 px-3 text-xs">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              {isEn ? "Sync" : "রিফ্রেশ"}
            </button>
            <Link href="/my" className="btn-outline-light py-2 px-3 text-xs">
              {isEn ? "Client Portal" : "ক্লায়েন্ট পোর্টাল"}
            </Link>
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer">
              <LogOut className="h-3.5 w-3.5" />
              {isEn ? "Sign Out" : "সাইন আউট"}
            </button>
          </div>
        </div>
      </div>

      <div className="section-container pt-6 space-y-6">
        <AdminKpiStrip kpis={kpis} isEn={isEn} />

        {toast && (
          <div className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${toast.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"}`}>
            <div className="flex items-center gap-2">
              {toast.type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" /> : <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />}
              <span>{toast.text}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer">✕</button>
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-b border-card-border pb-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${active ? "bg-navy text-white shadow-sm" : "bg-white text-navy/80 border border-card-border hover:border-teal hover:text-navy"}`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${tab.highlight && !active ? "bg-amber-100 text-amber-900" : active ? "bg-gold text-navy" : "bg-ivory text-navy/70"}`}>
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {activeTab === "leads" && (
          <LeadsTriageTab
            enquiries={enquiries}
            isEn={isEn}
            onStatusUpdated={(id, status) => setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)))}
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
            onSelectEnquiry={(id, guests) => { setSelectedEnquiryId(id); if (guests) setQuoteGuests(guests); }}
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
          <VenuesVendorsTab venues={venues} vendors={vendors} vendorsForbidden={vendorsForbidden} isEn={isEn} />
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
  );
}
