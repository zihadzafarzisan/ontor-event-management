# Cookie & Browser Storage Policy — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-LEG-057` |
| **Phase** | Phase 8 — Legal & Compliance |
| **Version** | 1.0.0 (Draft for Legal Review) |
| **Status** | Aligned with v0.1.0 Implementation & v1.0.0 Production Architecture |
| **Last Updated** | 2026-12-22 |
| **Owner** | Product & Compliance Lead, Ontor Event Management Bangladesh |

> [!NOTE]
> **Legal Review Notice:** This Cookie Policy reflects Ontor Event Management's exact browser storage implementation (cookies + `localStorage`) and consent workflow. Have Bangladesh legal counsel review before production launch alongside `55-privacy-policy.md`.

---

## 1. What Are Cookies & Local Storage?

When you visit **Ontor Event Management** (`https://ontorevents.com`), your browser may store small pieces of data using:
* **HTTP Cookies:** Small text files exchanged between your browser and our server (used primarily for secure Client Portal `/my` and Admin `/admin` authentication sessions and CSRF protection).
* **Browser `localStorage`:** Client-side key-value storage that stays on your device and is not automatically transmitted on every HTTP request (used to remember your English/Bengali language selection and your cookie consent choice).

---

## 2. Categories of Storage We Use

### 2.1 Strictly Necessary Cookies & Functional Storage (Always Active)

These items are essential for the website, language switcher, and authenticated Client Portal to function securely. They do not track you across other websites and cannot be disabled without breaking core functionality.

| Key / Cookie Name | Storage Type | Provider / Origin | Purpose | Expiry / Retention |
| :--- | :--- | :--- | :--- | :--- |
| `ontor-locale` | `localStorage` | First-party (`ontorevents.com`) | Remembers your chosen interface language (`"en"` for English or `"bn"` for Bengali) across reloads and routes | Persistent until cleared by user |
| `ontor-cookie-choice` | `localStorage` | First-party (`ontorevents.com`) | Records your consent banner decision (`"accepted"` or `"declined"`) so the banner does not reappear on every visit | Persistent until cleared or updated via Footer |
| `__Secure-authjs.session-token` (or `authjs.session-token` in dev) | `HttpOnly`, `Secure`, `SameSite=Lax` Cookie | First-party (Auth.js) | Keeps authenticated Client Portal (`/my`) and Admin (`/admin`) users securely signed in | Session / up to 7 days (sliding) |
| `__Host-authjs.csrf-token` | `HttpOnly`, `Secure`, `SameSite=Lax` Cookie | First-party (Auth.js) | Protects sign-in, quote approval, and portal forms against Cross-Site Request Forgery (CSRF) | Session |
| `__Secure-authjs.callback-url` | `HttpOnly`, `Secure`, `SameSite=Lax` Cookie | First-party (Auth.js) | Returns you to your intended `/my` page after signing in | Session |

### 2.2 Optional Analytics & Performance Measurement (Opt-In Only)

Optional analytics scripts are **blocked by default** until you click **"Allow"** (`অনুমতি দিন`) in the consent toast. If you click **"No, thanks"** (`না, ধন্যবাদ`) or ignore the banner, no optional analytics cookies or marketing pixels are loaded.

| Tool / Cookie (When Enabled) | Category | Purpose | Retention |
| :--- | :--- | :--- | :--- |
| Privacy-focused Web Analytics (e.g., Vercel Web Analytics / Plausible / GA4 Consent Mode v2) | Analytics | Measure aggregate page views, Event Design Studio completion rates, and Core Web Vitals (`LCP`/`INP`/`CLS`) on Dhaka mobile networks | Up to 13 months (if cookie-based) or cookieless |
| Campaign Attribution Tags (Optional, Phase 2) | Marketing (Opt-In) | Measure effectiveness of Facebook/Instagram wedding & corporate event campaigns | Up to 90 days (only when explicitly enabled & consented) |

### 2.3 Third-Party External Links
Clicking external outbound links — such as **WhatsApp (`wa.me`)** or **Google Maps (`maps.google.com`)** from our venue finder — opens those third-party services in a new tab (`rel="noopener noreferrer"`). Their own cookie and privacy policies govern your interaction once you leave `ontorevents.com`.

---

## 3. Consent Controls & Opt-Out Instructions

We provide clear, symmetrical consent controls in both English and Bengali:
1. **First-Visit Consent Banner:** Displayed at the bottom center of the viewport with equal-prominence **"No, thanks"** (`না, ধন্যবাদ`) and **"Allow"** (`অনুমতি দিন`) buttons.
2. **Change Your Mind Anytime:** Click **"Cookie choices"** (`কুকি সেটিংস`) in the site footer to reopen the consent prompt and switch between `Allow` and `No, thanks`. Switching to `No, thanks` updates `ontor-cookie-choice` to `"declined"`, stops loading optional analytics on subsequent loads, and clears any optional first-party analytics cookies.
3. **Browser-Level Controls:** You can also block or clear cookies and site data at any time via Chrome, Safari, Edge, or Firefox settings. Note that clearing `ontor-locale` resets the site language to English (`en`), and blocking strictly necessary cookies will prevent signing into `/my`.
4. **Global Privacy Control (GPC) / Do Not Track:** Where supported by the visitor's browser, Ontor Event Management honors `Sec-GPC: 1` signals by defaulting optional analytics to declined.

---

## 4. Technical Enforcement Rules (For Engineering & QA)

* Optional analytics scripts must check `ontor-cookie-choice === "accepted"` before initializing (verified by `TC-24` in `48-test-cases-test-scenarios.md`).
* All authentication cookies set by Auth.js in production must carry `HttpOnly`, `Secure`, and `SameSite=Lax` flags (verified by `SEC-03` in `51-security-testing-report.md`).
* `localStorage` reads/writes must fail gracefully if the user disables browser storage.

---

## 5. Contact

Questions regarding cookies or browser storage can be directed to `contact@ontorevents.com`.
