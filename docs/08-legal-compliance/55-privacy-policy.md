# Privacy Policy — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-LEG-055` |
| **Phase** | Phase 8 — Legal & Compliance |
| **Version** | 1.0.0 (Draft for Legal Review) |
| **Status** | Pending Bangladesh Legal Counsel Sign-Off |
| **Effective Date** | Upon Production Launch (v1.0.0) |
| **Last Updated** | 2026-12-22 |
| **Data Controller** | Ontor Event Management Bangladesh, Banani, Dhaka 1213, Bangladesh |
| **Contact Email** | `contact@ontorevents.com` |

> [!CAUTION]
> **Mandatory Legal Counsel Review Notice:** This Privacy Policy is a comprehensive operational draft prepared for engineering, product, and compliance alignment. **It does not constitute formal legal advice.** Before publishing to production on `ontorevents.com`, qualified legal counsel licensed in Bangladesh must review and approve all clauses against applicable statutes, including the **Cyber Security Act, 2023** (and any subsequent amendments or enacted Bangladesh Personal Data Protection legislation), Bangladesh Bank regulations (for Phase 2 payments), and consumer protection directives.

---

## 1. Introduction & Scope

**Ontor Event Management Bangladesh** ("**Ontor Event Management**", "**Ontor Events**", "**we**", "**us**", or "**our**") respects your privacy and is committed to protecting personal information collected through:
1. Our public bilingual (`en`/`bn`) website (`https://ontorevents.com`) and **Event Design Studio (`#planner`)**.
2. Free quotation enquiries, newsletter subscriptions, phone/WhatsApp consultations, and Banani office visits.
3. Our authenticated **Client Portal (`/my`)**, including event designs, itemised BDT quotations, menu selections, uploaded moodboards/files, payment records, **Guest & RSVP Management**, and **Vendor Onboarding Applications**.

---

## 2. Categories of Personal Data We Collect

| Data Category | Specific Fields Collected | Collection Source | Purpose of Processing |
| :--- | :--- | :--- | :--- |
| **Customer Enquiry Data** | Full name, phone/WhatsApp number, email address, event type, tentative event date, expected guest count, preferred area/venue, budget (BDT), transport/accommodation add-ons, free-text notes | Event Design Studio (`#planner`), Enquiry Modal, phone/WhatsApp | Review event requirements, check venue feasibility, prepare and deliver a free itemised BDT quotation |
| **Client Portal Account Data** | Full name, email address, securely hashed password (never plaintext), preferred language (`en`/`bn`), login timestamps, session tokens | `/my` registration & Auth.js authentication | Authenticate clients, secure access to private quotations, messages, and event timelines |
| **Guest & RSVP Data (Client-Provided)** | Guest full name, phone number, email address, WhatsApp number, RSVP status (`Confirmed`/`Pending`/`Declined`), dietary/allergy notes, table assignment, arrival/check-in status | Uploaded or entered by confirmed event hosts in `/my/guests` | Seating plans, hospitality desk check-in, catering dietary counts, and host-authorized RSVP coordination |
| **Booking, Financial & Communication Records** | Approved quotation versions, advance/milestone payment receipts, bank transfer reference numbers, corporate TIN/BIN (when corporate invoicing is requested), uploaded moodboards & messages | `/my`, Banani office, bank transfer verification, Phase 2 payment gateways | Confirm bookings, issue BDT invoices/receipts, comply with Bangladesh accounting & tax record laws |
| **Vendor Application Data** | Business/trade name, owner/contact name, phone, email, service category (decor, catering, AV, photography, transport), portfolio links, trade license / NID / TIN copies, rate sheets | Vendor onboarding form via `/my` or email | Evaluate, onboard, contract, and coordinate partner event suppliers |
| **Newsletter & Marketing Preferences** | Email address, double opt-in timestamp, preferred language | Footer newsletter form or Enquiry Modal opt-in checkbox | Send seasonal event ideas (e.g., winter wedding season, Cox's Bazar retreats) and offers |
| **Technical & Security Logs** | Anonymized/hashed IP address, browser user-agent, request timestamps, rate-limit counters, error diagnostics (redacted of PII) | Vercel edge, Next.js API, Sentry monitoring | Prevent spam/abuse, defend against unauthorized access, maintain platform availability |

---

## 3. Lawful Basis & Host Responsibility for Guest Data

### 3.1 Basis for Processing
We collect and process personal data only where:
* **Consent:** You submit an enquiry, opt into our newsletter, or accept non-essential analytics cookies.
* **Contractual Necessity:** Processing is required to prepare your quotation, coordinate venues/vendors, manage your booked event, or evaluate a vendor partnership.
* **Legal Obligation:** Retention of BDT tax invoices, payment records, and audit logs required under Bangladesh commercial and tax laws.
* **Legitimate Security Interests:** Fraud prevention, rate limiting, and RBAC access auditing.

### 3.2 Host Responsibility for Guest/RSVP Data
When a client enters guest details (names, phone/WhatsApp numbers, dietary requirements) into the `/my` Client Portal:
* The **client (event host)** is responsible for ensuring they have lawful permission to share their guests' contact details for event hospitality purposes.
* Ontor Event Management acts strictly as a service processor for guest lists: we **never** sell, rent, or use your event guests' contact details for Ontor's own marketing campaigns.

---

## 4. How We Share Personal Data

We **do not sell** personal data to third parties. We share data strictly on a need-to-know basis with:
1. **Event Delivery Partners (Only for Active Enquiries/Bookings):** Hotels, convention halls, caterers, floral/decor fabricators, transport operators, and hotel room-block managers solely to verify availability or execute your approved event.
2. **Infrastructure & Operational Sub-Processors:**
   * **Vercel** (Singapore `sin1` region) — web hosting and serverless compute.
   * **Managed PostgreSQL Provider** — encrypted database storage.
   * **Cloudflare R2 / Cloudinary** — private file storage (payment slips, moodboards) and public portfolio CDN.
   * **Resend** — transactional email delivery (enquiry confirmations, quotations, password resets).
   * **Phase 2 Payment Gateways (Future):** SSLCommerz, bKash, and Nagad when online payments are activated (Ontor will never store raw card numbers or mobile wallet PINs).
3. **Legal & Regulatory Authorities:** Where required by a valid court order or statutory obligation under the laws of Bangladesh.

Because cloud infrastructure providers may operate servers outside Bangladesh (e.g., Singapore `sin1`), cross-border transfers are protected by TLS 1.3 encryption in transit, AES-256 encryption at rest, and contractual confidentiality safeguards.

---

## 5. Data Retention Schedule

| Data Category | Standard Retention Period | Deletion / Anonymization Action |
| :--- | :--- | :--- |
| **Unconverted Enquiries** (no booking confirmed) | **18 months** from last interaction | Permanently purged or anonymized for aggregate analytics |
| **Guest & RSVP Lists (`/my/guests`)** | **90 days** after event completion (unless host exports/deletes earlier) | Permanently deleted from active database and aged out of encrypted backups |
| **Confirmed Booking & BDT Financial Records** | **6 years** from financial year-end | Retained per Bangladesh tax/accounting compliance, then securely purged |
| **Client Portal Accounts (`/my`)** | Active until client requests deletion (or 24 months inactivity after notice) | Account credentials and private files permanently erased |
| **Unsuccessful Vendor Applications** | **12 months** | Trade documents and contact records permanently deleted |
| **Security & Access Audit Logs** | **12 months** | Rolling automated purge |

---

## 6. Data Security Measures

We implement technical and organizational safeguards aligned with OWASP ASVS, including:
* End-to-end **HTTPS / TLS 1.3** encryption and HSTS across all routes.
* Passwords hashed using modern slow hashing (`Argon2id` / `bcrypt`); sessions stored in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
* Strict **Role-Based Access Control (RBAC)** and row-level ownership checks isolating every client's enquiries, quotations, and guest lists.
* Private bucket storage with short-lived signed URLs for uploaded payment slips and vendor trade licenses.
* Automated rate limiting and security audit logging for administrative actions.

---

## 7. Your Privacy Rights & How to Exercise Them

You (and any guest whose data has been entered on our platform) may request at any time:
1. **Access & Portability:** Receive a copy of the personal data we hold about you (including CSV export of your guest list).
2. **Correction:** Update inaccurate phone numbers, emails, event details, or dietary notes.
3. **Deletion ("Right to Erasure"):** Request deletion of your enquiry, guest entry, vendor application, or `/my` account (subject to mandatory financial invoice retention for completed bookings).
4. **Marketing Opt-Out:** Unsubscribe from seasonal emails via the one-click link in any newsletter or by emailing us.
5. **Cookie/Storage Preferences:** Update non-essential analytics consent at any time using the footer `"Cookie choices"` control.

**How to Contact Our Privacy Desk:**
* **Email:** `contact@ontorevents.com` (Subject: `Privacy Request — Ontor Event Management`)
* **Office:** Ontor Event Management Bangladesh, Banani, Dhaka 1213, Bangladesh
* **Hours:** Saturday–Thursday, 9:00 AM–6:00 PM BST (Friday closed)
* **Response Target:** Acknowledgement within **3 business days**; substantive fulfillment within **15 business days**.

---

## 8. Children's Privacy & Policy Updates

* Our services are directed to adults (18+) and authorized corporate representatives. We do not knowingly allow minors to create `/my` accounts or enter into event contracts.
* Material updates to this Privacy Policy will be published on this page with an updated `Last Updated` date and notified via email to active `/my` account holders.
