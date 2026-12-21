# Hosting & Infrastructure Document

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-62` |
| **Version** | `1.0.0` |
| **Status** | Approved |
| **Owner** | Cloud & Infrastructure Architect |
| **Last Updated** | `2026-12-22` |
| **Primary Region** | Singapore (`sin1` / `ap-southeast-1`) — optimized for Dhaka, Bangladesh |

---

## 1. Infrastructure Overview & Regional Strategy

**Ontor Event Management** runs on a cloud-native, serverless-first architecture designed for high availability during Bangladesh's peak wedding and corporate season (**November–March**), minimal operational overhead, and low round-trip latency for visitors in Dhaka and nationwide.

### Why Singapore (`sin1` / `ap-southeast-1`)?
* Bangladesh's international submarine cables (**SEA-ME-WE 4, SEA-ME-WE 5, and ITC links**) peer directly into Singapore and Mumbai.
* Hosting Vercel Serverless Functions and Managed PostgreSQL together in **Singapore (`sin1` / `ap-southeast-1`)** delivers **~40–65 ms RTT from Dhaka ISPs (Link3, AmberIT, Carnival, Grameenphone, Robi)** while keeping application-to-database queries within the same metropolitan region (**< 5 ms internal RTT**).
* Cloudflare's Edge network (with PoPs in **Dhaka DAC**, Kolkata, and Singapore) caches static assets, images, and DNS lookups locally in Bangladesh.

---

## 2. Production Topology Diagram

```mermaid
flowchart TB
    User["Visitors & Clients\n(Dhaka / Bangladesh / Global)"]
    CF["Cloudflare DNS + WAF + Edge Proxy\n(Dhaka DAC PoP)"]
    VercelEdge["Vercel Edge Network\n(Middleware, Static Assets, ISR Cache)"]
    VercelNode["Vercel Serverless Node.js 22\n(Region: sin1 Singapore)\nNext.js 15 App Router, /api/v1/*, Auth.js"]
    PG[("Managed PostgreSQL 16\nNeon / Supabase\n(ap-southeast-1 Singapore)\nPgBouncer Pooled + PITR")]
    Media["Cloudflare R2 + Cloudinary CDN\n(Gallery Photos, Venue Assets, Quote PDFs)"]
    Resend["Resend Transactional Email\n(SPF/DKIM Verified)"]
    Sentry["Sentry Error & Perf Telemetry"]

    User --> CF --> VercelEdge
    VercelEdge -->|Dynamic SSR / API / Auth| VercelNode
    VercelNode -->|Prisma Pooled| PG
    VercelNode -->|Signed Uploads / Asset URLs| Media
    VercelNode -->|Quote & Enquiry Emails| Resend
    VercelNode -.->|Exceptions & Traces| Sentry
    User -->|Optimized WebP/AVIF| Media
```

---

## 3. Compute & Runtime Architecture (Vercel)

| Layer | Runtime | Region | Responsibility | Configuration |
| --- | --- | --- | --- | --- |
| **Edge Middleware** (`src/middleware.ts`) | Vercel Edge Runtime | Global Edge | Locale detection (`en`/`bn`), security headers, auth session gate for `/my` & `/admin`, rate-limit pre-checks | Max execution `< 10ms` |
| **Static & ISR Pages** | Vercel Edge CDN | Global (cached at Dhaka/SIN PoPs) | Homepage, `/services`, 8 `/services/<slug>` pages, `/faq`, `/privacy-policy`, `/terms` | `revalidate = 3600` (1 hr) + on-demand `revalidateTag()` from `/admin` |
| **Dynamic SSR & API Route Handlers** | Node.js 22 LTS Serverless | `sin1` (Singapore) | `/api/v1/enquiries`, `/api/v1/quotations`, `/api/v1/venues`, `/api/v1/portal/*`, `/api/v1/admin/*`, Auth.js v5, PDF quotation rendering | `maxDuration: 30s` (60s for PDF export), 1024 MB memory |
| **Scheduled Cron Jobs** | Vercel Cron | `sin1` (Singapore) | Quote expiry reminders (`03:00 BST` daily), unconfirmed newsletter cleanup, DB health ping | Secured with `CRON_SECRET` Bearer header |

### Next.js Regional Pinning (`vercel.json`)
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "regions": ["sin1"],
  "framework": "nextjs",
  "crons": [
    {
      "path": "/api/v1/cron/quote-reminders",
      "schedule": "0 21 * * *"
    },
    {
      "path": "/api/v1/cron/cleanup-sessions",
      "schedule": "30 21 * * *"
    }
  ]
}
```
> Note: `21:00 UTC` corresponds to **03:00 BST (UTC+6)**, outside Dhaka business hours.

---

## 4. Managed Database Infrastructure (PostgreSQL 16)

* **Provider:** **Neon PostgreSQL (Scale Tier)** or **Supabase Pro (Managed Postgres)** deployed in **`aws-ap-southeast-1` (Singapore)** to co-locate with Vercel `sin1`.
* **Connection Pooling:** Serverless functions connect through **PgBouncer (Transaction Mode)** via `DATABASE_URL` (`?pgbouncer=true&connection_limit=10`), preventing connection exhaustion during traffic bursts.
* **Direct Migrations:** Prisma CLI (`prisma migrate deploy`) uses the non-pooled `DIRECT_URL`.
* **Storage & Scaling:** Initial allocation `10 GB` SSD with autoscaling compute (`0.25–4 vCPU`, `1–16 GB RAM`) to seamlessly absorb 5x–10x seasonal spikes during Nov–Mar wedding weekends or viral Facebook/Instagram ad campaigns.
* **Encryption:** TLS 1.2+ enforced in transit (`sslmode=require`); AES-256 encryption at rest.

---

## 5. Media Storage & Asset CDN (Cloudflare R2 + Cloudinary)

| Asset Class | Storage / CDN | Access Policy | Retention & Caching |
| --- | --- | --- | --- |
| **Public Event Gallery, Hero & Venue Photos** | Cloudinary (or Cloudflare R2 + Cloudflare Image Transformations) | Public read via `https://media.ontorevents.com` | `Cache-Control: public, max-age=31536000, immutable`; auto WebP/AVIF & responsive `srcset` |
| **Client Uploads & Reference Moodboards** (`/my`) | Cloudflare R2 private bucket (`ontor-private-prod`) | Private; served only via short-lived (`15 min`) presigned URLs after Auth.js ownership check | Bucket versioning enabled; 90-day soft-delete lifecycle |
| **Generated BDT Quotation PDFs & Invoices** | Cloudflare R2 private bucket (`ontor-private-prod/quotes/`) | Private; owner (`CLIENT`) or `ADMIN`/`COORDINATOR` RBAC check | 7-year financial audit retention |
| **Vendor Application Documents** | Cloudflare R2 private bucket (`ontor-private-prod/vendors/`) | `ADMIN` / `SUPER_ADMIN` only | 2-year retention |

---

## 6. Third-Party Managed Services

| Service | Purpose | Tier / Plan | Fallback / Resilience |
| --- | --- | --- | --- |
| **Cloudflare** | Authoritative DNS, WAF, DDoS protection, SSL edge, R2 | Pro / Free + R2 Pay-as-you-go | Anycast global network (100% DNS SLA) |
| **Resend** | Transactional emails (enquiry ack, BDT quote delivery, password reset, newsletter double opt-in) | Pro (50k emails/mo) | Retry queue with exponential backoff; Banani team alerts via WhatsApp/Slack |
| **Upstash Redis** | Distributed sliding-window API rate limiting (`/api/v1/enquiries`, `/api/auth/*`) | Pay-as-you-go (`ap-southeast-1`) | Fail-open with warning alert on Redis outage so leads are never dropped |
| **Sentry** | Error tracking, source maps, Web Vitals & API latency tracing | Team | Non-blocking async transport |
| **Plausible / GA4** | Privacy-friendly conversion & funnel analytics | Standard | Loaded only after cookie consent (for GA4) |

---

## 7. Environment Variable Matrix

All secrets are stored exclusively in **Vercel Project Environment Variables** and **GitHub Actions Environments** (`staging`, `production`). Never commit `.env` files with real credentials.

| Variable | Scope | Local | Staging | Production | Description |
| --- | --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Client + Server | `http://localhost:3000` | `https://staging.ontorevents.com` | `https://www.ontorevents.com` | Canonical URL for SEO, `hreflang`, OG tags |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Client + Server | `8801700000000` | `8801700000000` (test) | Production WhatsApp digits | Powers floating WhatsApp FAB & CTAs |
| `NEXT_PUBLIC_SENTRY_DSN` | Client + Server | Optional | Staging DSN | Production DSN | Browser & server Sentry ingestion |
| `DATABASE_URL` | Server only | Local PG URL | Staging Pooled URL | Prod Pooled URL (`sin1`) | Prisma runtime queries (PgBouncer) |
| `DIRECT_URL` | Server / CI only | Local PG URL | Staging Direct URL | Prod Direct URL (`sin1`) | Prisma migrations only |
| `AUTH_SECRET` | Server only | Dev random 32B | Unique 32B hex | Unique 32B hex (rotated annually) | Auth.js v5 JWT/session signing |
| `AUTH_URL` | Server only | `http://localhost:3000` | `https://staging.ontorevents.com` | `https://www.ontorevents.com` | Auth.js canonical callback URL |
| `RESEND_API_KEY` | Server only | Sandbox key | Staging key | Production scoped key | Outbound transactional emails |
| `EMAIL_FROM` | Server only | `dev@localhost` | `no-reply@staging.ontorevents.com` | `Ontor Events <no-reply@ontorevents.com>` | Verified sender identity |
| `OPS_ALERT_EMAIL` | Server only | Dev inbox | QA inbox | `contact@ontorevents.com` | Internal lead notification target |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | Server only | Local MinIO / mock | Staging R2 keys | Production R2 keys | Private/public object storage |
| `R2_BUCKET_PUBLIC` / `R2_BUCKET_PRIVATE` | Server only | Local buckets | `ontor-*-staging` | `ontor-*-prod` | Bucket isolation per environment |
| `UPSTASH_REDIS_REST_URL` / `TOKEN` | Server only | Optional | Staging Redis | Production Redis (`sin1`) | API & Auth rate limiting |
| `CRON_SECRET` | Server only | Dev token | Staging 32B hex | Production 32B hex | Protects `/api/v1/cron/*` endpoints |

---

## 8. Capacity Planning & Monthly Cost Estimate (Phase 1 MVP)

| Resource | Sizing (Phase 1 Launch) | Estimated Monthly Cost (USD) | Estimated Monthly Cost (BDT @ 120) |
| --- | --- | --- | --- |
| Vercel Pro (1–2 seats, 1 TB bandwidth) | Up to 150k monthly visitors | $20 – $40 | ৳2,400 – ৳4,800 |
| Managed PostgreSQL (Neon Scale / Supabase Pro) | 10 GB storage, PITR, Singapore | $19 – $25 | ৳2,280 – ৳3,000 |
| Cloudflare DNS + R2 Storage + CDN | 50 GB media, zero egress fees | $0 – $20 | ৳0 – ৳2,400 |
| Resend Pro | Up to 50,000 emails/month | $20 | ৳2,400 |
| Upstash Redis + Sentry Team | Rate limiting & observability | $0 – $26 | ৳0 – ৳3,120 |
| Domain Registration (`ontorevents.com`) | Annual amortized | ~$1 | ~৳120 |
| **Total Estimated Infrastructure OPEX** | **Phase 1 Production + Staging** | **$60 – $132 / mo** | **৳7,200 – ৳15,840 / mo** |

### Peak Season Scaling Thresholds (Nov–Mar)
* **Trigger:** Concurrent active users `> 500` or DB CPU `> 70%` sustained for 10 minutes.
* **Action:** Increase PostgreSQL compute ceiling to `4 vCPU`, verify Vercel ISR hit ratio `>= 90%`, and enable Cloudflare Cache Rules for public `/services/*` HTML responses.
