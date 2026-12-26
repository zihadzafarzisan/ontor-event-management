# Third-Party Integrations Guide

> Implementation reference for all external service adapters in Ontor Event Management. For architectural contracts, see [33-third-party-integration-document.md](../04-technical-architecture/33-third-party-integration-document.md).

Every integration is designed with a **sandbox/fallback mode** so local development works with zero external accounts and switches to live APIs automatically when credentials are added to `.env.local`.

## 1. Transactional Email (Resend)

- **File:** `src/server/notifications/email.ts`
- **Env Var:** `RESEND_API_KEY`
- **Functions:** `sendEnquiryReceiptEmail`, `sendQuotationReadyEmail`, `sendBookingConfirmedEmail`, `sendPasswordResetEmail`, `sendNewsletterConfirmEmail`
- **Behavior:**
  - **Live mode (`RESEND_API_KEY` set):** Calls `POST https://api.resend.com/emails` with bilingual (`en`/`bn`) HTML + text payloads.
  - **Sandbox mode (key unset):** Appends messages to `globalThis.__ontorDevEmailOutbox` (readable via `getDevEmailOutbox()`). In non-production mode, `/api/v1/auth/forgot-password` also returns `devResetUrl` for instant testing.

## 2. Online BDT Payment Gateways (SSLCommerz, bKash, Nagad)

- **Files:** `src/server/payments/types.ts`, `src/server/payments/gateways.ts`, `src/server/repositories/online-payments.repo.ts`, `src/app/api/v1/bookings/[id]/payments/initiate/route.ts`, `src/app/api/v1/webhooks/payments/[provider]/route.ts`, `src/app/pay/sandbox/[txId]/page.tsx`
- **Env Vars:** `PAYMENT_WEBHOOK_SECRET`, `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWD`, `SSLCOMMERZ_SANDBOX`, `BKASH_APP_KEY`, `BKASH_APP_SECRET`, `NAGAD_MERCHANT_ID`
- **Behavior:**
  - **Live mode:** Initiates hosted checkout sessions via provider credentials and settles via verified server-to-server webhook callbacks.
  - **Sandbox mode:** Redirects to `/pay/sandbox/[txId]` where you can trigger **Simulate Successful Payment** (POSTs a signed HMAC-SHA256 payload to `/api/v1/webhooks/payments/[provider]`), **Simulate Failure**, or **Cancel**.
  - **Settlement Guarantees:** Timing-safe HMAC verification, strict `amountBdt` matching (`409 AMOUNT_MISMATCH`), idempotent replay handling, and automatic `PENDING_ADVANCE` -> `CONFIRMED` booking transition when `totalPaidBdt >= advanceRequiredBdt`.

## 3. WhatsApp Business (Click-to-Chat & Cloud API v21.0)

- **File:** `src/server/notifications/whatsapp.ts`
- **Env Vars:** `NEXT_PUBLIC_WHATSAPP_NUMBER`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`
- **Behavior:**
  - **Click-to-Chat Deep Links:** `buildWhatsAppDeepLink(phone, text)` powers the floating WhatsApp FAB, enquiry confirmation button, and per-guest RSVP invite links in `/my`.
  - **Cloud API Templates:** `sendWhatsAppTemplate()` supports `quotation_ready`, `booking_confirmed`, `guest_rsvp_invite`, and `booking_message_alert` in `en`/`bn`. Calls `https://graph.facebook.com/v21.0/${phoneNumberId}/messages` when credentials exist, or records to `getDevWhatsAppLog()` locally.

## 4. Google Maps

- **Files:** `src/data/venues-catalog.ts`, `src/components/EventPlanner.tsx`, `src/features/admin/cms/VenueCmsSection.tsx`
- Each of the 48 listed venues carries a verified `mapUrl` (`https://maps.google.com/?q=...`) opening directly in a new tab from `#planner` and `/admin`. No API key is required for Phase 1–2 deep links (Google Places Autocomplete is planned for Phase 3).

## 5. Media Storage & Anti-Bot (Phase 3 Activation)

- **Cloudflare R2 / Cloudinary (`R2_BUCKET_NAME`):** Planned for hosting real event photography, uploaded offline bank slips, and persisted PDF archives.
- **Cloudflare Turnstile (`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`):** Reserved in `.env.example` for production bot protection on public enquiry, newsletter, and vendor forms.
