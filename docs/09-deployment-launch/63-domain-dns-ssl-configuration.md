# Domain, DNS & SSL Configuration

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-63` |
| **Version** | `1.0.0` |
| **Status** | Approved |
| **Owner** | Infrastructure & Security Lead |
| **Last Updated** | `2026-12-22` |
| **Primary Domain** | `ontorevents.com` (Canonical host: `https://www.ontorevents.com`) |

---

## 1. Domain Portfolio & Canonical Host Policy

| Domain / Subdomain | Role | Canonical / Redirect Behavior |
| --- | --- | --- |
| `www.ontorevents.com` | **Primary Production Website** | Serves Next.js 15 app over HTTPS (TLS 1.3) |
| `ontorevents.com` (Apex) | Root domain | `308 Permanent Redirect` -> `https://www.ontorevents.com$request_uri` |
| `staging.ontorevents.com` | Pre-production Staging | Protected via Vercel Deployment Protection / Basic Auth; `X-Robots-Tag: noindex, nofollow` |
| `media.ontorevents.com` | Public Media CDN (Cloudflare R2) | Serves optimized event gallery, venue & service images |
| `mail.ontorevents.com` (or `send.ontorevents.com`) | Resend Return-Path / Bounce Domain | Dedicated subdomain for transactional email reputation |
| `ontorevents.com.bd` *(Optional Phase 2)* | Bangladesh ccTLD brand defense | `301`/`308` redirect to `https://www.ontorevents.com` |

### Registrar & DNS Governance
* **Registrar:** Cloudflare Registrar (or Namecheap with Registrar Lock + DNSSEC enabled).
* **Authoritative DNS:** **Cloudflare DNS** (using Cloudflare nameservers, e.g., `ns1.cloudflare.com`, `ns2.cloudflare.com`).
* **Auto-Renewal:** Mandatory auto-renew enabled with primary corporate card + secondary backup card; renewal alerts sent 60, 30, and 14 days prior to expiry to `tech-ops@ontorevents.com`.
* **Registrar Lock & 2FA:** Domain transfer lock (`clientTransferProhibited`) active; hardware/TOTP MFA mandatory on Registrar and Cloudflare accounts.

---

## 2. Authoritative Cloudflare DNS Zone Records

> **Important Vercel + Cloudflare Rule:** For domains attached to Vercel, ensure Cloudflare SSL/TLS mode is set to **Full (Strict)** and disable Cloudflare Rocket Loader / Email Address Obfuscation (which break Next.js hydration and React 19 scripts). For Vercel-issued ACME SSL renewal, allow `/.well-known/acme-challenge/*` without redirects or WAF challenges.

| Type | Name / Host | Content / Target | Proxy Status | TTL | Purpose |
| --- | --- | --- | --- | --- | --- |
| `A` | `@` (`ontorevents.com`) | `76.76.21.21` *(Vercel Anycast IP)* | Proxied (Orange) or DNS Only* | Auto | Apex domain -> Vercel apex redirect |
| `CNAME` | `www` | `cname.vercel-dns.com` | DNS Only (Grey) during initial SSL issuance, then Proxied (Full Strict) or Vercel Edge | Auto | Production site `www.ontorevents.com` |
| `CNAME` | `staging` | `cname.vercel-dns.com` | DNS Only | Auto | Staging environment (`staging.ontorevents.com`) |
| `CNAME` | `media` | `<r2-public-bucket>.r2.dev` *(via R2 Custom Domain)* | Proxied (Orange) | Auto | Public image & static asset CDN |
| `MX` | `@` | `10 smtp.google.com` *(or Microsoft 365 / Zoho Mail)* | DNS Only | 3600 | Corporate inbox (`contact@ontorevents.com`) |
| `MX` | `send` | `10 feedback-smtp.ap-northeast-1.amazonses.com` *(Resend value)* | DNS Only | 3600 | Resend bounce handling |
| `TXT` | `@` | `v=spf1 include:_spf.google.com include:amazonses.com ~all` | DNS Only | 3600 | Root SPF authorization |
| `TXT` | `send` | `v=spf1 include:amazonses.com ~all` | DNS Only | 3600 | Transactional sender SPF |
| `TXT` | `resend._domainkey` | `p=MIGfMA0GCSqGSIb3DQEBAQUAA4...` *(from Resend dashboard)* | DNS Only | 3600 | DKIM 2048-bit signature for Resend |
| `TXT` | `google._domainkey` | `v=DKIM1; k=rsa; p=...` *(from Google Workspace)* | DNS Only | 3600 | DKIM signature for corporate email |
| `TXT` | `_dmarc` | `v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@ontorevents.com; adkim=s; aspf=s` | DNS Only | 3600 | DMARC enforcement (upgrade to `p=reject` after 30 days clean telemetry) |
| `CAA` | `@` | `0 issue "letsencrypt.org"` | DNS Only | 3600 | Restricts SSL issuance to authorized CAs |
| `CAA` | `@` | `0 issue "pki.goog"` | DNS Only | 3600 | Allows Cloudflare Google Trust Services certs |
| `TXT` | `@` | `google-site-verification=<token>` | DNS Only | 3600 | Google Search Console verification |

*\*Note: If Cloudflare Proxy (Orange Cloud) is enabled on `www` and `@`, configure a Cloudflare Configuration Rule to bypass edge caching for `/api/*`, `/my/*`, and `/admin/*` so authenticated sessions are never cached.*

---

## 3. Redirect & URL Normalization Rules

All redirects must execute in a **single hop** to preserve SEO link equity and minimize mobile latency in Bangladesh:

| Incoming Request | Status Code | Target URL | Layer |
| --- | --- | --- | --- |
| `http://ontorevents.com/*` | `308 Permanent Redirect` | `https://www.ontorevents.com/$1` | Cloudflare Always Use HTTPS + Redirect Rule |
| `https://ontorevents.com/*` | `308 Permanent Redirect` | `https://www.ontorevents.com/$1` | Vercel Domain Redirect (`ontorevents.com` -> `www.ontorevents.com`) |
| `http://www.ontorevents.com/*` | `308 Permanent Redirect` | `https://www.ontorevents.com/$1` | Cloudflare / Vercel Edge |
| Trailing slash normalization (e.g. `/services/catering/`) | `308 Permanent Redirect` | `/services/catering` | Next.js default (`trailingSlash: false`) |

---

## 4. SSL/TLS & Transport Security Configuration

| Setting | Required Value | Rationale |
| --- | --- | --- |
| **Cloudflare SSL/TLS Encryption Mode** | **Full (Strict)** | Prevents MITM between Cloudflare Edge and Vercel Origin |
| **Minimum TLS Version** | **TLS 1.2** (prefer **TLS 1.3** enabled) | Modern browser security while supporting older Android devices in Bangladesh |
| **Always Use HTTPS** | Enabled | Forces all HTTP traffic to HTTPS |
| **Automatic HTTPS Rewrites** | Enabled | Prevents mixed-content warnings on legacy links |
| **Certificate Provisioning** | Automated Let's Encrypt (Vercel) + Cloudflare Universal SSL | Zero manual cert renewals; auto-renews 30 days prior to expiry |
| **HSTS (HTTP Strict Transport Security)** | `max-age=31536000; includeSubDomains; preload` | Roll out progressively: `max-age=300` (Day 1) -> `max-age=86400` (Day 7) -> `max-age=31536000; includeSubDomains; preload` (Day 30) |
| **DNSSEC** | Enabled on Cloudflare & Registrar | Prevents DNS spoofing / cache poisoning |

### Security Headers (`next.config.ts`)
```ts
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];
```

---

## 5. Email Deliverability Verification Procedure (Resend + Corporate Mail)

Before production launch, run the following verification checks from a terminal:

```bash
# 1. Verify DNS A/CNAME resolution
dig +short www.ontorevents.com
dig +short ontorevents.com

# 2. Verify SPF, DKIM, and DMARC records
dig +short TXT ontorevents.com
dig +short TXT resend._domainkey.ontorevents.com
dig +short TXT _dmarc.ontorevents.com

# 3. Verify TLS 1.3 & single-hop redirect
curl -sI https://ontorevents.com | grep -iE "HTTP/|location:|strict-transport-security"
curl -sI https://www.ontorevents.com | grep -iE "HTTP/|strict-transport-security|x-frame-options"
```

### Acceptance Criteria
* **SSL Labs Grade:** `A` or `A+` on `https://www.ssllabs.com/ssltest/`.
* **Mail-Tester Score:** `>= 9.5 / 10` for transactional quotation emails sent from `no-reply@ontorevents.com` to Gmail, Outlook, and Yahoo inboxes (dominant email providers in Bangladesh).
* **DMARC Alignment:** SPF and DKIM both report `PASS` in Gmail "Show Original" headers.
