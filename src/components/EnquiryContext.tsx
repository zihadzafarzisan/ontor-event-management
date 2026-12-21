"use client";

import React, { createContext, useContext, useState } from "react";

export type VenueMode = "RECOMMEND" | "CURATED" | "OWN_VENUE" | "UNLISTED";

export interface EnquiryPrefill {
  eventType?: string;
  occasionSlug?: string;
  guests?: number;
  venueMode?: VenueMode;
  preferredArea?: string;
  preferredVenueId?: string;
  preferredVenueName?: string;
  needsTransport?: boolean;
  needsAccommodation?: boolean;
  message?: string;
}

interface EnquiryContextValue {
  isOpen: boolean;
  prefill: EnquiryPrefill;
  openEnquiry: (prefill?: EnquiryPrefill) => void;
  closeEnquiry: () => void;
}

const EnquiryContext = createContext<EnquiryContextValue | undefined>(undefined);

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefill, setPrefill] = useState<EnquiryPrefill>({});

  const openEnquiry = (data?: EnquiryPrefill) => {
    setPrefill(data ?? {});
    setIsOpen(true);
  };

  const closeEnquiry = () => {
    setIsOpen(false);
  };

  return (
    <EnquiryContext.Provider value={{ isOpen, prefill, openEnquiry, closeEnquiry }}>
      {children}
    </EnquiryContext.Provider>
  );
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) {
    throw new Error("useEnquiry must be used within EnquiryProvider");
  }
  return ctx;
}
