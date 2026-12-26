# Testing & Quality Assurance Guide

> Practical test runner, coverage, and QA verification guide. For the full test plan and 35 formal scenarios (`TC-01`–`TC-35`), see [47-software-test-plan.md](../07-qa-testing/47-software-test-plan.md) and [48-test-cases-test-scenarios.md](../07-qa-testing/48-test-cases-test-scenarios.md).

## 1. Automated Verification Commands (PowerShell 5.1)

Run all three gates before every commit or pull request:

```powershell
# 1. TypeScript strict type check
npm run typecheck

# 2. Vitest unit test suite (43 tests across 6 suites)
npm test

# 3. Full Next.js production build & route compilation
npm run build
```

Validate Prisma schema when `prisma/schema.prisma` changes:

```powershell
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ontor_events?schema=public"
npx prisma validate; if ($LASTEXITCODE -eq 0) { npx prisma generate }
```

## 2. Current Unit Test Suites (`tests/unit/`)

Configured via `vitest.config.ts` (resolves `@/` to `./src`).

| Test File | Tests | What It Verifies |
| :--- | :---: | :--- |
| `tests/unit/quote-engine.test.ts` | 8 | `FIXED`, `PER_GUEST`, `PER_DAY` math, optional item exclusion, flat & percentage discounts with clamping, service charge + VAT order, advance rounding, zero/negative edge cases |
| `tests/unit/validators.test.ts` | 13 | Bangladesh phone regex (`+8801...`, `01...`, invalid rejection), guest bounds (`1–100,000`), enquiry/register/newsletter/vendor Zod schemas |
| `tests/unit/rbac.test.ts` | 6 | 4-role `ROLE_LEVEL` hierarchy, full 4×4 `hasMinRole` matrix, `canAccessResource` owner vs non-owner IDOR protection |
| `tests/unit/pdf-generator.test.ts` | 4 | Valid `%PDF-1.4` header & `%%EOF` trailer, xref offsets, embedded quote number/line items/BDT totals, PDF string escaping |
| `tests/unit/csv-parser.test.ts` | 6 | RFC-4180 quoted commas/newlines, header aliases, missing-name error rows, RSVP normalization, 2,000-row truncation cap |
| `tests/unit/payments.test.ts` | 6 | HMAC-SHA256 signing & tamper rejection, sandbox checkout initiation, idempotent webhook settlement, amount-mismatch rejection, `PENDING_ADVANCE` -> `CONFIRMED` auto-transition |

**Total:** 6 files, **43 tests** passing in under 2 seconds.

## 3. Continuous Integration (`.github/workflows/ci.yml`)

GitHub Actions automatically runs on pushes and PRs:
1. `npm ci`
2. `npx prisma generate`
3. `npm run typecheck`
4. `npm test`
5. `npm run build`

## 4. Manual End-to-End QA Checklist (Local Dev)

Run `npm run dev` and test these core user journeys in both **English** and **বাংলা**:

1. **Storefront & Planner (`/`):** Toggle `English` / `বাংলা`, filter venues by area (`Banani`, `Cox's Bazar`) and search (`Sheraton`), select a venue + Transportation, click *Send My Plan & Get a Free Quote*, submit with `+8801712345678`, and verify a real `OEM-2026-NNNN` reference code appears.
2. **Client Portal (`/my`):** Sign in with Demo Client (`client@ontorevents.com` / `OntorClient123!`):
   - View Enquiries, open Quotations, click **Download PDF**, verify PDF opens cleanly.
   - Click **Approve Quotation** -> verify booking appears under Bookings.
   - Test **Pay Advance Online** (SSLCommerz/bKash/Nagad) -> complete payment on `/pay/sandbox/[txId]` -> verify booking transitions to `CONFIRMED`.
   - Open Guests tab -> import sample CSV -> copy a guest's `/rsvp/[token]` link -> open it in a private tab and submit `ATTENDING`.
   - Open Messages tab -> send a message and check persistence on refresh.
3. **Admin Console (`/admin`):** Sign in with Demo Admin (`admin@ontorevents.com` / `OntorAdmin123!`):
   - Triage a lead and launch it in the BDT Quote Builder -> issue a quotation.
   - Verify a pending offline payment under Bookings.
   - Add or toggle a venue in `CMS & Vendors` and approve/reject a vendor application.
   - Inspect `Governance & Audit` -> confirm audit log entries recorded your CMS mutations.
4. **Password Reset (`/my/reset-password`):** Submit `client@ontorevents.com`, open the returned local `devResetUrl`, set a new password, and sign in.

## 5. Planned Phase 3 Automated E2E (Playwright)

Install `@playwright/test` in Phase 3 to automate `TC-01`–`TC-35` across desktop Chromium, Safari/WebKit, and Android mobile viewports (`390×844`) plus `axe-core` WCAG 2.2 AA scans.
