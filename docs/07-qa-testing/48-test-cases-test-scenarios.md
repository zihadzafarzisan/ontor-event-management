# Test Cases & Test Scenarios — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-QA-048` |
| **Phase** | Phase 7 — Quality Assurance & Testing |
| **Version** | 1.0.0 |
| **Status** | Active Test Suite (`TC-01` – `TC-35`) |
| **Last Updated** | 2026-12-22 |
| **Owner** | QA Lead, Ontor Event Management Bangladesh |
| **Coverage** | Event Design Studio, Venue Filter, Enquiry/Quote Modal, EN/BN Switch, Services, Gallery, FAQ, `/my` Client Portal, `/admin` RBAC |

---

## 1. Execution Legend & Priority Definitions

* **P0 (Blocker / Release Gate):** Core lead capture, authentication, RBAC isolation, bilingual core navigation, financial quotation integrity.
* **P1 (High):** Venue search/filtering, service detail conversion flows, FAQ accordions, guest RSVP management, vendor applications.
* **P2 (Medium):** Gallery filtering, cookie consent toast persistence, floating CTA interactions, edge-case validation messages.
* **Automation Status:** `E2E` (Playwright), `Unit/API` (Vitest), `Manual/UAT` (Exploratory / visual check).

---

## 2. Event Design Studio (`#planner`) & Venue Filter (`TC-01` – `TC-08`)

| ID | Scenario / Title | Priority | Type | Preconditions | Test Steps | Expected Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Default planner state on initial load | P0 | E2E | Fresh browser session at `/` (`en` locale) | 1. Scroll to `#planner`.<br>2. Inspect defaults for Event type, Expected guests, Preferred venue, and checkboxes. | Event type defaults to `"Weddings & Receptions"`, Expected guests is `300`, Preferred venue shows `"Please recommend a venue"` (accordion collapsed), Transportation and Accommodation are unchecked, disclaimer visible below CTA. |
| **TC-02** | Select all 18 occasion types in planner dropdown | P1 | Unit/E2E | On `/#planner` | 1. Open Event type `<select>`.<br>2. Count options and select `"Destination Events"`. | Exactly 18 occasions from `OCCASIONS` appear (covering social, corporate, cultural, special). Selected value updates state cleanly. |
| **TC-03** | Guest count boundary validation (`1` to `100000`) | P1 | E2E | On `/#planner` | 1. Enter `0` or `-5` into Expected guests.<br>2. Enter `1` (lower bound).<br>3. Enter `100000` (upper bound).<br>4. Enter `100001` and attempt submit. | Input enforces `min=1`, `max=100000`; invalid `0` coerces/blocks submit; `1` and `100000` submit cleanly; `100001` triggers native/Zod validation error. |
| **TC-04** | Venue accordion expand/collapse & area dropdown filtering | P0 | E2E | On `/#planner` | 1. Click Preferred venue accordion trigger.<br>2. Verify area list contains 22 Dhaka areas + `Cox's Bazar` + `Sundarbans, Khulna` + `My area is not listed`.<br>3. Select `"Gulshan"`. | Accordion expands; chevron rotates; list filters strictly to Gulshan venues (`The Westin Dhaka`, `Amari Dhaka`, `Gulshan Club`); counter updates (`Matching venues: 3`). |
| **TC-05** | Live keyword search across venue name, area & type | P0 | E2E | Venue accordion open, Area = `"All areas"` | 1. Type `"ICCB"` into Search venues.<br>2. Clear and type `"Beach Resort"`.<br>3. Clear and type `"NonExistentHallXYZ"`. | `"ICCB"` matches `International Convention City Bashundhara (ICCB)`; `"Beach Resort"` matches `Sayeman Beach Resort` and `Sea Pearl Beach Resort & Spa`; unknown query renders empty-state message prompting `"I have my own venue"`. |
| **TC-06** | Choose curated venue & verify Google Maps outbound link | P1 | E2E | Venue accordion open | 1. Inspect `Maps` link on `"Sheraton Dhaka"`.<br>2. Click `Choose` on `"Sheraton Dhaka"`.<br>3. Re-open accordion to verify selected badge. | `Maps` anchor has valid `maps.google.com` URL, `target="_blank"`, and `rel="noopener noreferrer"`. Clicking `Choose` closes accordion, sets summary to `"Sheraton Dhaka"`, and shows `Selected` check when reopened. |
| **TC-07** | Quick fallback venue chips (`Recommend` & `Own venue`) | P1 | E2E | Venue accordion open | 1. Click `"I have my own venue"`.<br>2. Re-open and click `"Please recommend a venue"`. | Accordion closes on each selection; displayed venue label updates immediately to the chosen fallback and persists into quote prefill. |
| **TC-08** | Planner submission pre-fills Quote Modal & reveals `/my` link | P0 | E2E | On `/#planner` | 1. Select `"Corporate Events"`, guests `500`, area `"Banani"`, venue `"Sheraton Dhaka"`.<br>2. Check both `Transportation` and `Accommodation`.<br>3. Click `"Send My Plan & Get a Free Quote"`. | Enquiry modal opens with Event type = `"Corporate Events"`, Guests = `500`, Message = `"Venue preference: Sheraton Dhaka \| Preferred area: Banani \| Add-ons: Transportation, Accommodation"`. `"Continue in my account →"` link to `/my` appears below planner CTA. |

---

## 3. Enquiry & Free Quote Modal (`TC-09` – `TC-14`)

| ID | Scenario / Title | Priority | Type | Preconditions | Test Steps | Expected Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-09** | Required field validation on Enquiry Modal | P0 | E2E | Enquiry Modal open | 1. Leave `Your name *` and `Phone or WhatsApp *` empty.<br>2. Click `"Send enquiry"`.<br>3. Fill invalid email `"not-an-email"` and retry. | Form submission is prevented; focus moves to first invalid required field; invalid email format is rejected client-side and by server Zod schema (`400 Bad Request`). |
| **TC-10** | Valid Bangladesh phone formats & BDT budget step validation | P1 | Unit/E2E | Enquiry Modal open | 1. Test phone values `+8801711223344`, `01711223344`, `+880 1680-072195`, and invalid `"abc"`.<br>2. Enter Budget `500000` (step `1000`) and `-1000`. | Valid BD mobile numbers accepted; non-phone strings rejected by API validator; negative budget rejected (`min=0`); `500000` accepted and formatted as BDT in confirmation. |
| **TC-11** | End-to-end enquiry persistence & reference ID generation | P0 | E2E / API | Staging API + Postgres active | 1. Open modal via `"Start Planning"`.<br>2. Fill Name `"Tanvir Ahmed"`, Phone `"+8801711000111"`, Email `"tanvir@example.com"`, Date `"2027-02-14"`, Guests `400`, Budget `750000`, Newsletter checked.<br>3. Click `"Send enquiry"`. | `POST /api/enquiries` returns `201 Created` with unique reference (e.g. `ENQ-2027-XXXX`); row stored in `enquiries` table; confirmation state displays guest name, event summary, and WhatsApp follow-up CTA; staff email alert queued. |
| **TC-12** | Modal triggers from multiple entry points | P1 | E2E | Desktop viewport (`1280×800`) | 1. Click header `"Start Planning"`. Close.<br>2. Click left-edge vertical `"Plan your event"` sticky tab. Close.<br>3. Click footer enquiry trigger. | Every trigger opens `EnquiryModal` with `role="dialog"` and `aria-modal="true"`; closing via `X` button or `Escape` key resets `submitted` state cleanly on next open. |
| **TC-13** | Enquiry spam & rate-limit protection | P0 | API | API running with rate limiter | 1. Send 6 rapid `POST /api/enquiries` requests from the same IP within 60 seconds.<br>2. Submit payload with hidden honeypot field populated. | Requests 1–5 succeed (or per configured burst); 6th returns `429 Too Many Requests` with `Retry-After` header. Honeypot submission is silently rejected without creating DB records or emails. |
| **TC-14** | Non-binding enquiry & WhatsApp fallback links | P2 | E2E | Enquiry Modal open | 1. Verify subtitle text `"Free, non-binding enquiry · Itemised BDT quotation"`.<br>2. Inspect `tel:` and `wa.me` links in modal footer and floating FAB. | Links use `SITE_BRAND.phoneHref` and `SITE_BRAND.whatsappHref` with pre-encoded greeting text and `rel="noopener noreferrer"`. |

---

## 4. Bilingual Switch (`en` / `bn`) & Persistence (`TC-15` – `TC-18`)

| ID | Scenario / Title | Priority | Type | Preconditions | Test Steps | Expected Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-15** | Toggle English → Bengali across homepage | P0 | E2E | On `/` in `en` mode | 1. Click language switcher (`বাংলা`) in top utility bar.<br>2. Inspect notice banner, hero H1/subtitle, 18 occasion cards, 4 steps, planner labels, 8 benefits, 8 services, gallery, and footer. | All UI copy switches to Bengali with zero untranslated English labels (except proper brand/venue names where intentional); `localStorage["ontor-locale"] === "bn"`; `<html lang="bn">` updated. |
| **TC-16** | Locale persistence across page reload & route navigation | P0 | E2E | `locale` set to `bn` | 1. Hard reload `/`.<br>2. Navigate to `/services`, `/services/wedding-event-management`, `/faq`, and `/my`.<br>3. Toggle back to `English`. | Bengali locale persists across reload and all routes without hydration mismatch errors; toggling back updates `ontor-locale` to `"en"` everywhere. |
| **TC-17** | Bengali rendering in Enquiry Modal & validation state | P1 | E2E | `locale` set to `bn` | 1. Open Enquiry Modal from planner.<br>2. Verify title `"আমাদের সাথে ইভেন্ট পরিকল্পনা করুন"`, field labels, button `"অনুসন্ধান পাঠান"`, and post-submit confirmation copy. | All modal labels, placeholders, and confirmation summary display clean Bengali copy without line-height clipping or button wrapping defects. |
| **TC-18** | URL query locale override (`?lang=bn` / `?lang=en`) | P1 | E2E | Fresh incognito session | 1. Visit `/?lang=bn`.<br>2. Visit `/services/catering?lang=en`. | Initial render respects `?lang` query param (matching `hreflang` SEO links) and syncs client state without flash of wrong language. |

---

## 5. Services, Occasions, Gallery & FAQ (`TC-19` – `TC-24`)

| ID | Scenario / Title | Priority | Type | Preconditions | Test Steps | Expected Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-19** | Services Hub `/services` renders all 8 services | P1 | E2E | Navigate to `/services` | 1. Verify all 8 `SERVICES` cards render.<br>2. Click each service detail link. | All 8 routes (`/services/event-planning` through `/services/destination-events`) return HTTP `200` and display matching H1, tagline, deliverables, 3 FAQs, cross-sell cards, and quote/WhatsApp CTAs. |
| **TC-20** | Invalid service slug returns 404 page | P1 | E2E | Navigate to `/services/non-existent-service` | 1. Request `/services/non-existent-service`. | Returns HTTP `404` with branded Not Found UI and working link back to `/services` and `/`. |
| **TC-21** | Service page `"Get a Free Quote"` pre-selects relevant context | P1 | E2E | On `/services/destination-events` | 1. Click `"Get a Free Quote"`. | Opens `EnquiryModal` pre-populated with Destination Events context (or scrolls/routes to planner with event pre-selected). |
| **TC-22** | Gallery category filter buttons (`All` + 7 categories) | P2 | E2E | On `/#gallery` | 1. Verify default `All` displays all 8 items.<br>2. Click `"Weddings"`.<br>3. Click `"Corporate Events"`.<br>4. Click `"All"`. | `"Weddings"` displays strictly wedding items (`g1`, `g2`); `"Corporate Events"` displays `g3`; active button visually highlighted (`aria-pressed="true"`); `All` restores all 8 items. |
| **TC-23** | FAQ page (`/faq`) accordion expand/collapse & bilingual Q&A | P1 | E2E | Navigate to `/faq` | 1. Expand each FAQ item.<br>2. Verify answers cover free BDT quotes, non-reservation venues, BYO venue, offline payment, and 30-day cancellation policy.<br>3. Toggle to `bn` and verify translated Q&As. | Every FAQ toggles open/closed via click and keyboard (`Enter`/`Space`); all policy statements align with Phase 8 legal docs (`56`, `58`, `59`). |
| **TC-24** | Cookie consent toast accept/decline persistence | P2 | E2E | Fresh session (`ontor-cookie-choice` unset) | 1. Load `/`; confirm toast appears at bottom center.<br>2. Click `"No, thanks"` → reload page.<br>3. Clear storage, reload, click `"Allow"` → reload. | Toast disappears immediately on choice; `localStorage["ontor-cookie-choice"]` stores `"declined"` or `"accepted"`; toast does not reappear on reload; analytics scripts load **only** when `"accepted"`. |

---

## 6. Client Portal (`/my`) Authentication & Features (`TC-25` – `TC-30`)

| ID | Scenario / Title | Priority | Type | Preconditions | Test Steps | Expected Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-25** | Unauthenticated access redirect on protected `/my/*` routes | P0 | E2E / API | Logged-out browser | 1. Request `/my/quotes`, `/my/guests`, and `GET /api/portal/enquiries`. | Page routes redirect to `/my` sign-in screen with `callbackUrl`; API endpoints return `401 Unauthorized` with no leaked record data. |
| **TC-26** | Client sign-up, email verification & sign-in flow | P0 | E2E | Staging Auth.js + Mailpit/Resend | 1. Register new client account with strong password.<br>2. Verify email token.<br>3. Sign in with valid credentials.<br>4. Retry with wrong password 5 times. | Account created with hashed password (Argon2id/bcrypt); valid login sets `HttpOnly`, `Secure`, `SameSite=Lax` session cookie and opens `/my` dashboard; invalid attempts return generic error (no user enumeration) and trigger rate limit. |
| **TC-27** | View itemised BDT quotation & approve before expiry | P0 | E2E / API | Signed in as `client.test@ontorevents.com` with active quote | 1. Open quotation detail in `/my/quotes`.<br>2. Verify line items sum to total BDT, advance amount, and `validUntil` date.<br>3. Click `"Approve Quotation"`. | Status transitions `SENT → APPROVED`, approval timestamp and user ID recorded in audit log, and offline advance payment instructions appear. |
| **TC-28** | Expired quotation blocks self-service approval | P0 | API / E2E | Quote with `validUntil < now()` | 1. Attempt to approve expired quote via UI and direct `POST /api/portal/quotes/:id/approve`. | UI disables Approve button with `"Quotation Expired — Request Updated Quote"` notice; direct API call returns `409 Conflict` / `422 Unprocessable Entity`. |
| **TC-29** | Guest list & RSVP CRUD + CSV export in `/my/guests` | P1 | E2E | Signed in as `client.test@ontorevents.com` with confirmed booking | 1. Add guest (Name, Phone/WhatsApp, Email, Dietary note, Table `#4`, RSVP `CONFIRMED`).<br>2. Edit RSVP to `DECLINED`.<br>3. Delete test guest. | CRUD operations persist to PostgreSQL, summary counts (`Confirmed`, `Pending`, `Declined`) update accurately, and CSV export strips CSV formula-injection prefixes (`=`, `+`, `-`, `@`). |
| **TC-30** | Cross-tenant IDOR protection on `/my` resources | P0 | API | Signed in as `client.other@ontorevents.com` | 1. Call `GET /api/portal/enquiries/{client_test_id}`, `GET /api/portal/quotes/{client_test_quote_id}`, and `PATCH /api/portal/guests/{client_test_guest_id}`. | Every request returns `403 Forbidden` or `404 Not Found`; zero fields from `client.test`'s records appear in response body or error stack. |

---

## 7. Admin Dashboard (`/admin`) & RBAC (`TC-31` – `TC-35`)

| ID | Scenario / Title | Priority | Type | Preconditions | Test Steps | Expected Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-31** | Role-based access denial on `/admin` for non-staff users | P0 | E2E / API | Signed in as `CLIENT` and `VENDOR_APPLICANT` | 1. Navigate to `/admin`, `/admin/enquiries`, `/admin/users`.<br>2. Call `POST /api/admin/quotes` and `DELETE /api/admin/venues/:id`. | UI redirects/displays `403 Forbidden`; all `/api/admin/**` endpoints reject with `403 Forbidden` verified server-side from Auth.js session token. |
| **TC-32** | Coordinator creates itemised BDT quotation from enquiry | P0 | E2E / API | Signed in as `COORDINATOR` | 1. Open enquiry `ENQ-2027-XXXX` in `/admin/enquiries`.<br>2. Add 3 line items (Stage Decor `180000`, Catering `320000`, AV `50000`), set 7-day expiry, set 40% advance tier.<br>3. Save and click `"Send to Client"`. | Server computes subtotal `550,000 BDT`, advance `220,000 BDT`, balance `330,000 BDT` (ignoring any tampered client totals); quote status becomes `SENT`; client receives email and sees quote in `/my`. |
| **TC-33** | Admin records offline advance payment & confirms booking | P0 | E2E / API | Signed in as `ADMIN`; quote in `APPROVED` state | 1. Open booking payment ledger.<br>2. Enter bank transfer reference, amount `220000 BDT`, receipt date, and upload slip.<br>3. Click `"Verify & Confirm Booking"`. | Payment recorded in immutable ledger with verifying admin ID; booking transitions `PENDING_ADVANCE → CONFIRMED`; duplicate submission with same bank reference triggers uniqueness warning; receipt email sent. |
| **TC-34** | Coordinator vs Admin privilege separation | P0 | API | Signed in as `COORDINATOR` | 1. Attempt to access `/admin/users` or `PATCH /api/admin/users/:id/role` to escalate self to `ADMIN`.<br>2. Attempt to hard-delete a verified payment record. | Both operations return `403 Forbidden`; payment ledger supports reversal/credit notes only (never destructive delete) and logs unauthorized attempt. |
| **TC-35** | Admin venue catalog & vendor application moderation | P1 | E2E | Signed in as `ADMIN` | 1. Add a new Dhaka venue in `/admin/venues` and toggle `isActive = true`.<br>2. Review a submitted vendor application (`PENDING → APPROVED`).<br>3. Verify new venue appears in public `#planner` search. | Public venue finder reflects newly activated venue immediately (cache revalidated via `revalidateTag("venues")`); vendor receives status notification and audit log records moderator ID and timestamp. |

---

## 8. Traceability Summary

| Functional Area | Test Case IDs | Count | P0 Count |
| :--- | :--- | :---: | :---: |
| Event Design Studio & Venue Filter | `TC-01` – `TC-08` | 8 | 4 |
| Enquiry & Quote Modal | `TC-09` – `TC-14` | 6 | 3 |
| Bilingual Localization (`en`/`bn`) | `TC-15` – `TC-18` | 4 | 2 |
| Services, Gallery, FAQ & Cookie Consent | `TC-19` – `TC-24` | 6 | 0 |
| Client Portal (`/my`) Auth & Data | `TC-25` – `TC-30` | 6 | 5 |
| Admin Dashboard (`/admin`) & RBAC | `TC-31` – `TC-35` | 5 | 4 |
| **Total** | **`TC-01` – `TC-35`** | **35** | **18** |
