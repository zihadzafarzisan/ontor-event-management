"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import type { AdminToast, AdminVendorApp, UserRole } from "./types";
import { extractList, isAdminRole } from "./helpers";
import { VenueCmsSection, type ManagedVenue } from "./cms/VenueCmsSection";
import { VendorReviewSection } from "./cms/VendorReviewSection";

interface CmsManagerTabProps {
  userRole: UserRole;
  isEn: boolean;
  onDataChanged: () => Promise<void> | void;
  onNotify: (toast: AdminToast) => void;
}

export function CmsManagerTab({
  userRole,
  isEn,
  onDataChanged,
  onNotify,
}: CmsManagerTabProps) {
  const canManage = isAdminRole(userRole);

  const [venues, setVenues] = useState<ManagedVenue[]>([]);
  const [vendors, setVendors] = useState<AdminVendorApp[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCmsData = useCallback(async () => {
    if (!canManage) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [venRes, vndRes] = await Promise.all([
        fetch("/api/v1/admin/venues", { cache: "no-store" }),
        fetch("/api/v1/vendors/apply", { cache: "no-store" }),
      ]);
      if (venRes.ok) {
        const json = await venRes.json();
        setVenues(extractList<ManagedVenue>(json.data, "venues"));
      }
      if (vndRes.ok) {
        const json = await vndRes.json();
        setVendors(extractList<AdminVendorApp>(json.data, "applications"));
      }
    } catch {
      onNotify({
        type: "error",
        text: isEn
          ? "Could not load CMS venues and vendor queue."
          : "সিএমএস ভেন্যু ও ভেন্ডর তালিকা লোড করা যায়নি।",
      });
    } finally {
      setLoading(false);
    }
  }, [canManage, isEn, onNotify]);

  useEffect(() => {
    void loadCmsData();
  }, [loadCmsData]);

  if (!canManage) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-700" />
        <h2 className="mt-3 text-base font-bold text-navy">
          {isEn
            ? "Admin Permission Required"
            : "অ্যাডমিন অনুমতি প্রয়োজন"}
        </h2>
        <p className="mt-1 text-xs text-navy/70">
          {isEn
            ? "Only ADMIN or SUPER_ADMIN staff can add/deactivate venues and approve vendor applications."
            : "শুধুমাত্র ADMIN বা SUPER_ADMIN ব্যবহারকারীরা ভেন্যু পরিচালনা ও ভেন্ডর অনুমোদন করতে পারেন।"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <VenueCmsSection
        venues={venues}
        loading={loading}
        isEn={isEn}
        onVenuesChange={setVenues}
        onRefresh={loadCmsData}
        onDataChanged={onDataChanged}
        onNotify={onNotify}
      />
      <VendorReviewSection
        vendors={vendors}
        loading={loading}
        isEn={isEn}
        onVendorsChange={setVendors}
        onDataChanged={onDataChanged}
        onNotify={onNotify}
      />
    </div>
  );
}
