# User Acceptance Testing (UAT) Plan & Sign-Off — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-QA-054` |
| **Phase** | Phase 7 — Quality Assurance & Testing |
| **Version** | 1.0.0 |
| **Status** | Ready for Staging UAT Cycle |
| **Last Updated** | 2026-12-22 |
| **Owner** | Product / Operations Lead & QA Lead, Ontor Event Management Bangladesh |
| **Environment** | Staging (`https://staging.ontorevents.com`) — Dhaka Business Review |

---

## 1. Purpose & UAT Objectives

User Acceptance Testing (UAT) validates that the **Ontor Event Management** platform fulfills real-world Dhaka event-planning workflows, brand positioning, bilingual English/Bengali quality, and legal/business policies before Go-Live. UAT is executed by **non-engineering business stakeholders** (Operations Managers, Senior Event Coordinators, Finance Representative, and Legal/Compliance Reviewer) using realistic Bangladesh event scenarios.

---

## 2. UAT Entry Requirements

UAT begins only after QA certifies:
1. All automated CI tests (`Vitest`, `Playwright`, `axe-core`) are green on Staging.
2. Zero open `Sev-1` or `Sev-2` defects exist (`53-bug-defect-tracking-report.md`).
3. Realistic Dhaka venue directory, 8 service pages, FAQs, legal policy pages, and sample BDT quotation templates are seeded on Staging.
4. Staging email delivery (Resend sandbox / designated internal test inboxes) and WhatsApp deep-links are verified active.

---

## 3. Business Acceptance Scenarios (`UAT-01` – `UAT-10`)

| UAT ID | Business Scenario | Stakeholder Role | Acceptance Criteria (What "Good" Looks Like) | Result |
| :--- | :--- | :--- | :--- | :---: |
| **UAT-01** | **Dhaka Wedding Enquiry Funnel (English)** | Event Coordinator | A prospective bride/groom selects `"Weddings & Receptions"`, `600` guests, filters `"Cantonment"` → `"Sena Kunja"`, checks `Transportation`, submits quote modal, receives reference ID & confirmation email, and sees clear non-reservation notice. | Pending Staging |
| **UAT-02** | **Bengali Family Holud / Akika Journey (`bn`)** | Operations Lead (Native Bengali Reviewer) | Switching to `বাংলা` delivers natural, culturally respectful Bengali copy across homepage, Event Design Studio, Enquiry Modal, Services, and FAQ with no awkward machine-translated phrasing or clipped Bengali glyphs on mobile. | Pending Staging |
| **UAT-03** | **Corporate Summit & Formal BDT Quotation** | Corporate Sales Lead | A corporate client submits an ICCB conference enquiry for `1,200` attendees. Staff logs into `/admin`, builds an itemised BDT quotation (Stage/AV, Catering, Stalls, VAT/Service notes) with 7-day validity, and sends it; client reviews and approves cleanly inside `/my`. | Pending Staging |
| **UAT-04** | **Destination Retreat (Cox's Bazar / Sundarbans)** | Destination Coordinator | Visitor navigates from homepage occasion card → `/services/destination-events` → verifies Nov–Mar peak-season details & deliverables → requests quote with `Accommodation` + `Transportation` pre-selected. | Pending Staging |
| **UAT-05** | **BYO Venue & Unlisted Area Fallback** | Event Coordinator | Host selects `"I have my own venue"` (e.g., Dhanmondi rooftop / family residence) and `"My area is not listed"`. Preference carries accurately into the admin enquiry view so coordinator can schedule a site visit. | Pending Staging |
| **UAT-06** | **Offline Advance Payment & Booking Confirmation** | Finance Representative | After client approves a BDT quotation, Finance records an offline bank transfer / Banani office receipt in `/admin`, uploads verification slip, and confirms booking. Client sees updated `"Confirmed"` status and balance due in `/my`. | Pending Staging |
| **UAT-07** | **Quotation Expiry & Re-Quote Handling** | Operations Lead | An expired quotation (`validUntil` passed) prevents client approval in `/my`, clearly explains that venue/vendor pricing requires refresh, and lets the coordinator issue Revision v2. | Pending Staging |
| **UAT-08** | **Client Portal Guest & RSVP Management** | Event Coordinator (acting as Host) | Confirmed wedding host adds 15 guests (including phone, WhatsApp, dietary/allergy notes, table number), updates RSVPs, and exports a clean guest list CSV for the on-site hospitality desk. | Pending Staging |
| **UAT-09** | **Vendor Onboarding Application Review** | Procurement / Vendor Manager | A Dhaka floral or catering vendor submits an application via `/my` / vendor portal with portfolio and trade info; Admin reviews, requests clarification or approves, and vendor status updates accurately. | Pending Staging |
| **UAT-10** | **Legal Disclaimers, Cookie Consent & Cancellation Clarity** | Legal / Compliance Reviewer | Non-reservation venue disclaimer, 30-day cancellation/refund policy, privacy policy (covering guest/RSVP PII), terms, and cookie opt-in/opt-out controls are accessible from footer and consistent across FAQ & booking emails. | Pending Staging |

---

## 4. UAT Business Readiness Checklist

| Category | Check Item | Pass / Fail | Notes |
| :--- | :--- | :---: | :--- |
| **Branding & Contact** | Live Banani, Dhaka office address, verified phone (`tel:`), WhatsApp (`wa.me`), `contact@ontorevents.com`, and Sat–Thu 9 AM–6 PM hours displayed accurately. | [ ] | Replace `+880 1700-000000` placeholder prior to sign-off. |
| **Bilingual Quality** | Both `en` and `bn` copy reviewed and signed off by Dhaka Operations team (zero lorem ipsum, zero leftover reference brand names). | [ ] | Verify zero accidental `MyEventBD` strings remain anywhere. |
| **BDT Formatting** | All quotations, budgets, and invoices clearly display currency as **BDT (৳)** with accurate lakh/comma formatting and itemised line totals. | [ ] | Confirm VAT/tax display aligns with Dhaka accounting rules. |
| **Lead SLA Notification** | Submitting a test enquiry alerts the Banani sales inbox within 60 seconds with full planner selections attached. | [ ] | Check spam/SPF/DKIM deliverability on Gmail & corporate Outlook. |
| **Mobile Field Usability** | Operations staff successfully open `/admin` and `/my` on mobile phones over Dhaka 4G without horizontal scroll or broken modals. | [ ] | Tested on Android Chrome & iPhone Safari. |
| **Legal & Compliance** | Privacy Policy, Terms & Conditions, Cookie Policy, Booking & Payment Policy, and Cancellation & Refund Policy links resolve and match operational practice. | [ ] | Pending external Bangladesh legal counsel review sign-off. |

---

## 5. UAT Defect Disposition & Re-Test Rules

* Any failure during UAT is logged immediately using the defect template in `53-bug-defect-tracking-report.md` tagged with `uat-finding`.
* **Go-Live Blockers:** Any failed `UAT-01`, `UAT-02`, `UAT-03`, `UAT-06`, or `UAT-10` scenario halts launch until remediated and re-verified by the failing stakeholder.
* **Conditional Approval:** Minor cosmetic or copy tweaks (`Sev-3`/`Sev-4`) may be accepted for post-launch Sprint 1.1 only with written sign-off from the Product/Operations Lead.

---

## 6. Stakeholder UAT Approval Matrix

Launch of **Ontor Event Management v1.0.0** requires formal sign-off from all required approvers below:

| Stakeholder Role | Name / Designee | Scope Approved | Decision (`Approved` / `Conditional` / `Rejected`) | Date | Signature / Record |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Founder / Managing Director** | Ontor Event Management Leadership | Overall business readiness & brand standards | Pending UAT Execution | — | — |
| **Operations & Events Lead (Dhaka)** | Senior Operations Manager | Planner flows, venue catalog, Bengali copy, `/admin` ops | Pending UAT Execution | — | — |
| **Finance & Accounts Lead** | Accounts Manager | Itemised BDT quotations, offline advance ledger, refund rules | Pending UAT Execution | — | — |
| **QA Lead** | Quality Assurance Lead | Exit criteria (`47`), `TC-01`–`TC-35`, a11y, perf & security gates | Pending UAT Execution | — | — |
| **Engineering / Tech Lead** | Lead Full-Stack Engineer | Production stability, migrations, rollback readiness | Pending UAT Execution | — | — |
| **Legal Counsel (Advisory)** | Bangladesh Legal Advisor | Phase 8 legal policies (`55`–`60`) reviewed prior to public launch | Pending Legal Review | — | — |
