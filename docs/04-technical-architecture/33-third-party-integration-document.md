# Third-Party Integration Document — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-INT-033` |
| **Phase** | Phase 4 — Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [HLD](./26-high-level-design.md), [API Specification](./31-api-specification.md), [Security Architecture](./32-security-architecture-document.md) |

---

## 1. Integration Strategy & Adapter Pattern

All external services are isolated behind typed adapter interfaces in `src/lib/integrations/*`. Domain services never invoke third-party HTTP endpoints directly; instead they call internal adapters (`EmailProvider`, `StorageProvider`, `MessagingProvider`, `PaymentGateway`) that enforce strict timeouts (`<= 8 s`), structured error capture, idempotency, and mock implementations for local development and automated testing.

---

## 2. Integration Matrix Overview

| Service / Provider | Purpose | Phase | Auth Mechanism | Fallback Strategy |
| :--- | :--- | :---: | :--- | :--- |
| **Resend** | Bilingual transactional emails (enquiry receipts, quotes, auth, newsletter) | Phase 1 | Bearer API Key (`RESEND_API_KEY`) + Webhook Signing Secret | Log failed dispatch in DB; retry via Admin UI / cron |
| **WhatsApp Business** | Floating click-to-chat FAB + pre-filled quote handoff (P1); Cloud API templates (P2) | P1 / P2 | `wa.me` deep links (P1); Meta System User Token + HMAC webhook (P2) | Fallback to phone (`tel:`) + Resend email |
| **Google Maps / Places** | Curated venue map links (P1); custom venue autocomplete & geocoding (P2) | P1 / P2 | Public Maps URLs (P1); HTTP-referrer restricted API Key (P2) | Free-text venue name & area input |
| **Cloudflare R2 + Cloudinary** | Private PDFs/payment slips (R2) + public gallery image optimization (Cloudinary) | Phase 1 | R2 S3 Access Key/Secret; Cloudinary signed upload preset | Gradient card fallbacks already built into `src/data/site.ts` |
| **SSLCommerz / bKash / Nagad** | Online BDT advance & balance payments (Cards, MFS) | Phase 2 | Store ID/Password + Validation API; OAuth/AppKey + RSA/HMAC | Phase 1 offline bank transfer & office receipt flow |
| **Cloudflare Turnstile** | Bot protection on public forms | Phase 1 | Public Site Key + Server Secret (`TURNSTILE_SECRET_KEY`) | Strict IP rate limiting via Upstash Redis |
| **Sentry** | Full-stack exception tracking & performance tracing | Phase 1 | DSN + Source Map Auth Token (build-time only) | Structured JSON server stdout logs |
| **Plausible / GA4** | Conversion funnel analytics (`#planner` → Enquiry → Booking) | Phase 1 | Domain/Measurement ID (gated behind `ontor-cookie-choice`) | Internal PostgreSQL funnel metrics in `/admin` |

---

## 3. Detailed Provider Specifications

### 3.1 Resend (Transactional Email)

* **SDK & Templates:** `resend` + `@react-email/components` stored in `src/lib/email/templates/*`. Every template accepts `locale: "en" | "bn"`.
* **Sender Domain Configuration:** Verify `ontorevents.com` with SPF, DKIM (2048-bit), and DMARC (`p=quarantine` → `p=reject`). Send from `Ontor Event Management <no-reply@ontorevents.com>` with `reply_to: contact@ontorevents.com`.
* **Core Email Flows:**
  1. `enquiry-received-client`: Reference code (`OEM-YYYY-NNNN`), event summary, non-binding venue disclaimer, WhatsApp button.
  2. `enquiry-alert-ops`: Dispatched to Banani operations inbox with direct `/admin/leads/{id}` link.
  3. `quotation-sent`: Itemised BDT summary, grand total, advance required, validity expiry date, `/my` approval CTA, and PDF link.
  4. `booking-confirmed`: Payment receipt details, booking code (`BK-YYYY-NNNN`), coordinator contact, guest portal link.
  5. `auth-verify-email` / `auth-reset-password` / `newsletter-double-opt-in`.
* **Webhooks (`POST /api/v1/webhooks/resend`):** Verified via Svix signature headers; marks bounced addresses on `NewsletterSubscriber` to protect sender reputation.

### 3.2 WhatsApp Business (Click-to-Chat & Cloud API)

* **Phase 1 (Click-to-Chat):** Already scaffolded in `SITE_BRAND.whatsappHref` and `FloatingUI.tsx`. Enhanced with dynamic context builders (`src/lib/integrations/whatsapp.ts`):
  ```typescript
  export function buildWhatsAppEnquiryUrl(params: {
    referenceCode?: string;
    eventType: string;
    guests: number;
    locale: "en" | "bn";
  }): string {
    const text =
      params.locale === "bn"
        ? `আসসালামু আলাইকুম, অন্তর ইভেন্ট ম্যানেজমেন্ট। আমার ${params.eventType} (${params.guests} অতিথি) নিয়ে কথা বলতে চাই। রেফারেন্স: ${params.referenceCode ?? "নতুন"}`
        : `Hello Ontor Event Management, I would like to discuss my ${params.eventType} (${params.guests} guests). Ref: ${params.referenceCode ?? "New enquiry"}`;
    return `https://wa.me/8801700000000?text=${encodeURIComponent(text)}`;
  }
  ```
* **Phase 2 (Meta WhatsApp Cloud API v21.0):**
  * Pre-approved Meta utility templates (`en` & `bn`) for: `quotation_ready`, `booking_confirmed`, `guest_rsvp_invite`, `event_day_reminder`.
  * Webhook (`GET/POST /api/v1/webhooks/whatsapp`) verifies `X-Hub-Signature-256` HMAC-SHA256 using `WHATSAPP_APP_SECRET` to ingest delivery receipts and opt-outs.

### 3.3 Google Maps & Places

* **Phase 1:** Every `Venue` record stores a validated `https://maps.google.com/?q=...` URL (matching `src/data/site.ts`), opened with `target="_blank" rel="noopener noreferrer"`. Zero API billing cost.
* **Phase 2:** Optional Google Places Autocomplete (New) inside `#planner` when the user chooses `"I have my own venue"` or `"My area is not listed"`, restricted to `includedRegionCodes: ["bd"]`, using session tokens to minimize per-request billing, with HTTP referrer restrictions locked to `ontorevents.com/*`.

### 3.4 Cloudflare R2 & Cloudinary (Media & Document Storage)

* **Dual-Bucket Architecture:**
  * **Public Media (`Cloudinary` or public R2 + CDN):** High-resolution photography for hero banner, 18 occasions, 8 services, and `#gallery` portfolio. Served via `next/image` with automatic `f_auto,q_auto` (AVIF/WebP) and responsive `srcSet`.
  * **Private Documents (`Cloudflare R2` private bucket):** Generated quotation PDFs (`quotations/{quoteNumber}-v{version}.pdf`), payment receipts (`receipts/{paymentId}.pdf`), client bank deposit slips (`slips/{bookingId}/{uuid}.jpg`), and vendor trade licenses (`vendors/{appId}/{uuid}.pdf`).
* **Upload Security Flow:** Client requests `POST /api/v1/uploads/presign` → Server validates role, file size (`<= 10 MB`), and MIME type (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`) → Returns 5-minute presigned R2 PUT URL → Client uploads directly to R2 → Client submits `storageKey` to domain endpoint.

### 3.5 Phase 2 Bangladesh Payment Gateways (SSLCommerz, bKash, Nagad)

Unified behind `PaymentGateway` interface (`initiateCheckout`, `verifyCallback`, `queryTransaction`, `initiateRefund`):

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client (/my/bookings)
    participant API as /api/v1/bookings/:id/payments/initiate
    participant DB as PostgreSQL
    participant GW as SSLCommerz / bKash / Nagad
    participant WH as /api/v1/webhooks/payments/:provider

    Client->>API: POST initiate { amountBdt, method: "SSLCOMMERZ" | "BKASH" | "NAGAD" }
    API->>DB: INSERT Payment (status=INITIATED, gatewayTxnId=uuid)
    API->>GW: Create checkout session (amount, currency="BDT", ipn_url)
    GW-->>API: { gatewayPageUrl }
    API-->>Client: 201 { redirectUrl }
    Client->>GW: Complete Card / bKash / Nagad OTP payment
    GW->>WH: Server-to-Server IPN / Webhook callback
    WH->>GW: Mandatory server-side Transaction Validation API call
    GW-->>WH: VALID { amount, currency="BDT", bank_tran_id }
    WH->>DB: Tx: Payment=CAPTURED, Booking=CONFIRMED (if advance met), AuditLog
    GW-->>Client: Redirect to /my/bookings/:id?payment=processing
    Client->>API: Poll GET /api/v1/payments/:id -> Confirmed!
```

* **Critical Payment Security Rules:**
  1. Never trust browser redirect query params (`success_url`) to mark a payment as paid. Only verified server-to-server validation confirms a transaction.
  2. Assert `validatedAmount === payment.amountBdt` and `validatedCurrency === "BDT"` before updating status.
  3. Enforce `gatewayTxnId` unique constraint for idempotent webhook replay handling.
  4. Provide dedicated sandbox flags (`SSLCOMMERZ_IS_SANDBOX=true`, `BKASH_ENV=sandbox`) for local and staging environments.

### 3.6 Sentry & Privacy-Respecting Analytics

* **Sentry (`@sentry/nextjs`):** Configured across `sentry.client.config.ts`, `sentry.server.config.ts`, and `sentry.edge.config.ts`. Traces sample rate `0.2` in production, `1.0` in staging; PII scrubbed in `beforeSend`.
* **Analytics (Plausible / GA4):** Loaded strictly when `localStorage["ontor-cookie-choice"] === "accepted"` (already managed by `src/components/FloatingUI.tsx`). Custom funnel events: `planner_started`, `venue_selected`, `enquiry_modal_opened`, `enquiry_submitted`, `whatsapp_clicked`, `locale_toggled`, `quotation_approved`.
