# Product Requirements Document (PRD)

> Compact developer reference for Ontor Event Management. For the full formal specification, see [08-product-requirements-document.md](../02-requirements-engineering/08-product-requirements-document.md).

## 1. Product Summary

**Ontor Event Management** is a bilingual (`en` / `bn`) event planning and operations web platform serving Dhaka, Cox's Bazar, and the Sundarbans. Visitors design an event online without creating an account, receive a free itemised Bangladeshi Taka (BDT) quotation, approve it in the Client Portal (`/my`), confirm with an advance payment, and manage guests and communications through event day.

## 2. Target Users

| Persona | Primary Goal | Entry Point |
| :--- | :--- | :--- |
| **Wedding / Family Host** | Plan Holud, Akd, Reception, Walima, or milestone birthdays with transparent BDT pricing and guest RSVPs | `/#planner`, `/my`, `/rsvp/[token]` |
| **Corporate Admin / HR** | Organize AGMs, product launches, seminars, or expos with formal itemised BDT quotes and AV/stall delivery | `/services/corporate-events`, `/#planner` |
| **Destination Organizer** | Plan Cox's Bazar beach events or Sundarbans river cruises with hotel blocks and transport | `/services/destination-events`, `/#planner` |
| **Vendor Partner** | Apply to join Ontor's vetted catering, decor, photography, or AV partner network | `/vendors/apply` |
| **Event Coordinator / Admin** | Triage leads, build itemised BDT quotes, verify advance payments, manage venues/vendors, and audit changes | `/admin` |

## 3. Core Product Loops

1. **Plan to Lead (`/` -> `#planner` -> `EnquiryModal`):**
   - Pick from 18 event occasions, enter guest count (`1–100,000`), filter 48 venues across 25 areas (or choose "Please recommend a venue" / "I have my own venue"), and toggle Transportation or Accommodation.
   - Submitting generates a tracked reference code (`OEM-YYYY-NNNN`) via `POST /api/v1/enquiries` with Bangladesh phone validation (`+8801XXXXXXXXX` / `01XXXXXXXXX`).
   - Display a persistent non-reservation notice: venue preferences are not confirmed reservations until reviewed and backed by an approved advance payment.
2. **Lead to Confirmed Booking (`/admin` <-> `/my`):**
   - Coordinators triage leads in `/admin` (`NEW` -> `UNDER_REVIEW` -> `QUOTED`) and build itemised BDT quotations (`FIXED`, `PER_GUEST`, `PER_DAY`, optional add-ons, discounts, service charge, VAT, advance percentage, expiry date).
   - Clients review the quotation in `/my`, download the A4 PDF (`GET /api/v1/quotations/[id]/pdf`), and click **Approve Quotation**, creating a `Booking` (`PENDING_ADVANCE`).
   - Clients pay the required advance via offline bank/Banani office proof (verified by Admin) or online BDT gateways (SSLCommerz, bKash, Nagad). Once `totalPaidBdt >= advanceRequiredBdt`, the booking automatically moves to `CONFIRMED`.
3. **Guest, RSVP & Messaging Operations:**
   - Clients add guests individually or upload a CSV (up to 2,000 rows), share token-scoped `/rsvp/[token]` links (no guest login required), track table seating and dietary notes, and exchange messages with coordinators inside `/my`.

## 4. Release Scope Matrix

| Scope | Features | Status |
| :--- | :--- | :---: |
| **Phase 1 (MVP)** | Bilingual storefront, 18 occasions, 8 service pages, `#planner` with 48 venues, `EnquiryModal`, 10 FAQs, 4 legal pages, `/vendors/apply`, Auth/RBAC, `/my` portal, `/admin` lead triage & quote builder, offline payment verification | Complete |
| **Phase 2 (Automation)** | A4 BDT PDF quotation export, Resend bilingual email adapter, password reset, bulk CSV guest import (2,000 rows), inline guest edits, public `/rsvp/[token]`, SSLCommerz/bKash/Nagad checkout + HMAC webhooks + sandbox, WhatsApp Cloud API adapter, threaded booking messages, Admin Venue/Vendor CMS, User RBAC & Audit Logs | Complete |
| **Phase 3 (Launch & Scale)** | Real licensed event photography on R2/Cloudinary + `next/image`, Playwright E2E tests (`TC-01` to `TC-35`), k6 load testing, managed PostgreSQL provisioning, Cloudflare DNS/TLS + Vercel `sin1` production launch | Next |

## 5. Key Success Metrics

- Planner-to-enquiry completion rate >= 18% of interactive `#planner` sessions.
- Coordinator first response SLA <= 4 business hours (Sat–Thu, 9:00 AM–6:00 PM BST).
- Mobile Core Web Vitals on Dhaka 4G: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.10`.
- Zero unauthorized cross-account data access (IDOR) across `/my` and `/admin`.
