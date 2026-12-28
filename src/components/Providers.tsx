"use client";

import React from "react";
import { LocaleProvider } from "@/components/LocaleContext";
import { EnquiryProvider } from "@/components/EnquiryContext";
import { EnquiryModal } from "@/components/EnquiryModal";
import { FloatingUI } from "@/components/FloatingUI";
import { PublicRefreshRedirect } from "@/components/PublicRefreshRedirect";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      <EnquiryProvider>
        <PublicRefreshRedirect />
        {children}
        <EnquiryModal />
        <FloatingUI />
      </EnquiryProvider>
    </LocaleProvider>
  );
}
