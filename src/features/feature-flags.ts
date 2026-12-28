export interface FeatureFlags {
  heroSection: boolean;
  noticeStrip: boolean;
  occasionsGrid: boolean;
  eventsPages: boolean;
  howItWorksBand: boolean;
  eventPlanner: boolean;
  benefitsSection: boolean;
  servicesShowcase: boolean;
  gallerySection: boolean;
  galleryPage: boolean;
  finalCtaBand: boolean;
  stickyPlanTab: boolean;
  refreshRedirectHome: boolean;
  whatsAppFab: boolean;
  cookieToast: boolean;
  newsletter: boolean;
  vendorApplications: boolean;
  clientPortal: boolean;
  adminDashboard: boolean;
  pdfQuotationExport: boolean;
  passwordReset: boolean;
  guestCsvAndRsvp: boolean;
  onlinePayments: boolean;
  bookingMessages: boolean;
  adminCmsAndAudit: boolean;
  fitosaunaClone: boolean;
}

export type FeatureKey = keyof FeatureFlags;

/**
 * Central feature toggles for Ontor Event Management.
 * Set any flag to `false` to disable that feature cleanly in one place.
 */
export const FEATURES: FeatureFlags = {
  heroSection: true,
  noticeStrip: true,
  occasionsGrid: true,
  eventsPages: true,
  howItWorksBand: true,
  eventPlanner: true,
  benefitsSection: true,
  servicesShowcase: true,
  gallerySection: true,
  galleryPage: true,
  finalCtaBand: true,
  stickyPlanTab: false,
  refreshRedirectHome: true,
  whatsAppFab: false,
  cookieToast: true,
  newsletter: true,
  vendorApplications: true,
  clientPortal: true,
  adminDashboard: true,
  pdfQuotationExport: true,
  passwordReset: true,
  guestCsvAndRsvp: true,
  onlinePayments: true,
  bookingMessages: true,
  adminCmsAndAudit: true,
  fitosaunaClone: true,
};
