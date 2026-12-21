# Performance Testing Report — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-QA-050` |
| **Phase** | Phase 7 — Quality Assurance & Testing |
| **Version** | 1.0.0 |
| **Status** | Performance Budgets & k6 Plan Approved; v0.1.0 Baseline Captured |
| **Last Updated** | 2026-12-22 |
| **Owner** | QA Lead & DevOps/Architecture Lead, Ontor Event Management Bangladesh |
| **Deployment Target** | Vercel (`sin1` Singapore region for ~45–65ms RTT from Dhaka) + Managed PostgreSQL + R2/Cloudinary CDN |

---

## 1. Objectives & Dhaka Network Profile

Performance directly governs enquiry conversion in Bangladesh, where wedding and corporate clients frequently browse over mobile 4G networks (Grameenphone, Robi, Banglalink) during evening peak hours (7:00 PM–11:30 PM BST, UTC+6) and during the peak wedding & destination season (**November–March**).

Performance engineering goals:
1. Maintain **Good** Core Web Vitals on both mobile 4G and desktop broadband.
2. Keep initial JavaScript payloads lean by leveraging **Next.js 15 Server Components** and avoiding heavy client-side libraries.
3. Guarantee API stability under seasonal marketing bursts (e.g., Facebook/Instagram wedding campaign traffic spikes).

---

## 2. Core Web Vitals & Lighthouse Performance Budgets

### 2.1 Core Web Vitals Targets (75th Percentile Real User & Lab)

| Metric | Target (Good) | Warning Threshold | Fail / Release Blocker | Measurement Method |
| :--- | :---: | :---: | :---: | :--- |
| **LCP** (Largest Contentful Paint) | `<= 2.0s` (Desktop) / `<= 2.5s` (Mobile 4G) | `2.5s – 3.5s` | `> 3.5s` | Lighthouse CI (Slow 4G) + Vercel Speed Insights |
| **INP** (Interaction to Next Paint) | `<= 150ms` | `150ms – 200ms` | `> 200ms` | Playwright interaction trace + Web Vitals RUM |
| **CLS** (Cumulative Layout Shift) | `<= 0.05` | `0.05 – 0.10` | `> 0.10` | Lighthouse CI across `en` & `bn` switches |
| **TTFB** (Time to First Byte, Dhaka → `sin1`) | `<= 300ms` (CDN edge) / `<= 600ms` (SSR) | `600ms – 800ms` | `> 800ms` | k6 + Synthetic checks from Singapore/Mumbai/Dhaka |
| **FCP** (First Contentful Paint) | `<= 1.5s` | `1.5s – 1.8s` | `> 1.8s` | Lighthouse CI |

### 2.2 Lighthouse Category & Resource Budgets

| Route | Perf (Mobile) | Accessibility | Best Practices | SEO | Max Transfer (Initial Load) | Max Client JS (gzip) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` (Homepage + Planner) | >= 88 | >= 95 | >= 95 | >= 95 | <= 900 KB | <= 160 KB |
| `/services` | >= 90 | >= 95 | >= 95 | >= 95 | <= 750 KB | <= 140 KB |
| `/services/[slug]` | >= 90 | >= 95 | >= 95 | >= 95 | <= 750 KB | <= 140 KB |
| `/faq` | >= 92 | >= 95 | >= 95 | >= 95 | <= 500 KB | <= 120 KB |
| `/my` (Client Portal) | >= 85 | >= 95 | >= 95 | >= 80 | <= 800 KB | <= 180 KB |

---

## 3. k6 Load & Stress Testing Plan

### 3.1 Workload Scenarios

| Scenario | Traffic Pattern | Virtual Users (VUs) | Duration | Target Endpoints | Pass Criteria |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **S1: Normal Evening Browse** | Steady state | 50 VUs | 10 min | `GET /`, `GET /services/*`, `GET /api/venues`, `GET /faq` | `p95 < 350ms`, error rate `< 0.1%` |
| **S2: Peak Wedding Campaign Burst** | Ramp 0 → 200 VUs (2m), hold (5m), ramp down | 200 VUs | 9 min | `GET /`, `GET /api/venues?area=Banani`, `POST /api/enquiries` (throttled per simulated IP) | `p95 < 500ms` reads, `p95 < 800ms` writes, `0` HTTP 5xx errors |
| **S3: Client Portal RSVP Spike** | Concurrent authenticated hosts | 75 VUs | 10 min | `GET /api/portal/enquiries`, `GET /api/portal/quotes`, `POST/PATCH /api/portal/guests` | `p95 < 450ms`, Postgres connection pool saturation `< 75%` |
| **S4: Stress / Breakpoint Discovery** | Step ramp +50 VUs every 2 min | Up to 500 VUs | 20 min | Mixed read/write (85% read, 15% write) | Graceful degradation (429/queueing); clean recovery within 60s of load drop |
| **S5: Soak / Endurance** | Constant moderate load | 40 VUs | 60 min | Mixed public + portal endpoints | Zero memory leaks, flat p95 latency trend, stable DB connections |

### 3.2 Reference k6 Script (`tests/perf/enquiry-funnel.k6.js`)

```javascript
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "2m", target: 50 },
    { duration: "5m", target: 200 },
    { duration: "2m", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    "http_req_duration{type:public}": ["p(95)<400"],
    "http_req_duration{type:api_write}": ["p(95)<800"],
  },
};

const BASE_URL = __ENV.TARGET_URL || "https://staging.ontorevents.com";

export default function () {
  const home = http.get(`${BASE_URL}/`, { tags: { type: "public" } });
  check(home, { "homepage 200": (r) => r.status === 200 });

  const venues = http.get(`${BASE_URL}/api/venues?area=Banani`, {
    tags: { type: "public" },
  });
  check(venues, { "venues 200": (r) => r.status === 200 });

  sleep(2);

  if (Math.random() < 0.15) {
    const payload = JSON.stringify({
      name: `LoadTest Host ${__VU}-${__ITER}`,
      phone: "+8801711000999",
      email: `loadtest-${__VU}@example.com`,
      eventType: "Weddings & Receptions",
      guests: 350,
      budgetBdt: 650000,
      message: "Venue preference: Sheraton Dhaka | Add-ons: Transportation",
    });
    const res = http.post(`${BASE_URL}/api/enquiries`, payload, {
      headers: {
        "Content-Type": "application/json",
        "X-LoadTest-Bypass-Key": __ENV.LOADTEST_KEY || "",
      },
      tags: { type: "api_write" },
    });
    check(res, { "enquiry created (201)": (r) => r.status === 201 });
  }

  sleep(1);
}
```

---

## 4. Baseline Findings (v0.1.0 Next.js Scaffold)

An architectural and bundle review of the v0.1.0 codebase (`Next.js 15.2.4`, `React 19`, `Tailwind CSS v4`, `lucide-react`) produced the following baseline observations:

| Area | Current State (v0.1.0) | Assessment | Production Optimization Action |
| :--- | :--- | :---: | :--- |
| **Font Loading** | System UI font stack (`system-ui, sans-serif`) — zero external font network requests | **Optimal** | Keep system stack or, if adding `Noto Sans Bengali` / brand display serif, load via `next/font/google` with `display: "swap"` and Bengali subsetting only. |
| **Icon Bundle** | `lucide-react` named ES imports (`Building2`, `MapPin`, `Search`, etc.) | **Good** | Tree-shaken cleanly by Next.js; monitor bundle with `@next/bundle-analyzer`. |
| **Client Hydration Scope** | `HomeClient.tsx`, `EventPlanner.tsx`, `EnquiryModal.tsx`, `FloatingUI.tsx`, `LocaleContext.tsx` run as Client Components | **Watch** | Keep static sections (steps, benefits, service descriptions) rendered via Server Components or split `EnquiryModal` with `next/dynamic` (`ssr: false`) when closed to cut initial JS. |
| **Gallery & Hero Media** | CSS gradient placeholders in v0.1.0; production will load event photography | **High Risk** | Enforce `next/image` with WebP/AVIF, explicit `width`/`height` (zero CLS), `priority` on hero LCP image only, and lazy loading on `#gallery` and `#events` cards. |
| **Venue Directory Filtering** | Synchronous `useMemo` over in-memory `VENUES` array (18 items now, 48+ in production) | **Good** | Keep `<= 100` active venues cached via Next.js `unstable_cache` / ISR (`revalidate: 3600`) so live search remains `< 5ms` INP without per-keystroke DB hits. |
| **Database Pooling** | Planned PostgreSQL + Prisma on Vercel Serverless | **High Risk** | Configure Prisma with PgBouncer / connection pooler URL (`DATABASE_URL` pooled + `DIRECT_URL` for migrations) and add B-tree indexes on `enquiries(status, createdAt)`, `venues(area, isActive)`, and `guests(bookingId, rsvpStatus)`. |

---

## 5. Bottleneck Remediation & Pre-Launch Gate

Before promoting v1.0.0 to production:
1. Run Lighthouse CI on staging against all 5 core routes using simulated Mobile Slow 4G throttling.
2. Execute k6 Scenarios **S1**, **S2**, and **S3** against staging (`sin1`) and verify `p95` latencies, zero 5xx responses, and PgBouncer pool utilization `< 75%`.
3. Confirm `Cache-Control` headers on static assets (`public, max-age=31536000, immutable`) and CDN caching on R2/Cloudinary gallery images.
4. Archive Lighthouse JSON reports and k6 summary outputs in the release evidence folder for `66-pre-launch-checklist.md`.
