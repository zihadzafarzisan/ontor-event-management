# AGENTS.md: Working Guide for AI Coding Agents

Read this file before modifying any code or documentation in `e:\Ontor_Event_Management`.

## 1. Repository Identity & Stack

- **App:** Ontor Event Management (Dhaka, Cox's Bazar, and Sundarbans event management platform; bilingual `en` / `bn`; currency `BDT`; timezone `BST / UTC+6`).
- **Framework:** Next.js 15 (`App Router`), React 19, TypeScript 5.8 (`strict: true`), Tailwind CSS v4 (`@tailwindcss/postcss`), Lucide React.
- **Backend & Data:** Next.js Route Handlers under `src/app/api/v1/`, Zod validation (`src/server/validators/schemas.ts`), Prisma 6 + PostgreSQL (`prisma/schema.prisma`), plus a pre-seeded in-memory fallback (`src/server/repositories/memory-state.ts`) when `DATABASE_URL` is unset.
- **Auth:** Signed HTTP-only JWT cookie (`ontor_session`) via `jose` (HS256) + `bcryptjs` hashing + 4-role RBAC (`CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`).
- **Testing:** Vitest (`npm test`, currently 43 tests across 6 suites under `tests/unit/`).

## 2. Hard Architectural Rules

1. **Keep every feature isolated.** Do not grow monolithic files.
   - Homepage sections belong in `src/features/home/`.
   - Client Portal features belong in `src/features/portal/` (with sub-folders `guests/`, `payments/`).
   - Admin Console features belong in `src/features/admin/` (with sub-folders `cms/`, `governance/`).
   - Standalone feature pages belong in `src/features/<feature>/` (e.g., `auth/`, `rsvp/`, `payments/`, `messages/`).
   - Domain data lives in `src/data/<domain>.ts` and is re-exported through `src/data/site.ts`.
   - Server storage lives in `src/server/repositories/<domain>.repo.ts` and is re-exported through `src/server/data/store.ts` (or `admin-cms.repo.ts` for admin CMS).
2. **Respect feature flags.** Register new user-facing features in `src/features/feature-flags.ts` (`FEATURES`) and record their file paths in `docs/FEATURE_MAP.md`.
3. **Preserve dual-mode storage.** Every new repository function must work both when `isDatabaseConfigured()` is `true` (Prisma/PostgreSQL) and when running locally with no database (in-memory fallback on `globalThis`).
4. **Never leak server modules to the browser.** Files under `src/server/` and `prisma/` must never be imported from `"use client"` components.
5. **Next.js 15 async dynamic params.** Dynamic route handlers and pages receive `params: Promise<{ ... }>` and must `await params` (or `React.use(params)` in client pages).
6. **Consistent API envelopes.** Return responses using `ok()` and `fail()` from `src/server/http/response.ts`. Never return raw stack traces or password hashes.
7. **Integer BDT math only.** Store and calculate all currency values in whole integer BDT (`Int`, suffixed with `Bdt`) using `src/server/pricing/quote-engine.ts`.
8. **Enforce RBAC and ownership on every protected route.** Check `getSessionFromCookies()`, `hasMinRole()`, and `canAccessResource(session, ownerId)` on every `/my`, `/admin`, and `/api/v1/*` handler.

## 3. Copy & Documentation Standards

- Keep all English and Bengali UI copy direct, concrete, and human.
- **No AI slop:** Avoid banned buzzwords (`leverage`, `robust`, `streamline`, `empower`, `facilitate`, `utilize`, `elevate`, `seamless`, `orchestrate`, `bespoke`, `harness`, `cutting-edge`, `tapestry`, `realm`, `paramount`, `transformative`, `meticulous`).
- **No decorative em dashes (`—`):** Use commas, colons, periods, parentheses, or hyphens (`-`). Use en dashes (`–`) only for numeric/date/time ranges (e.g., `9:00 AM–6:00 PM`).
- Preserve TypeScript identifiers and API enum strings (`CURATED`, `RECOMMEND`, `OWN_VENUE`, `UNLISTED`) unchanged.

## 4. Shell & Verification Rules (Windows PowerShell 5.1)

This workspace runs on Windows PowerShell 5.1:
- Use `;` and check `$LASTEXITCODE` instead of `&&` or `||`.
- Before finishing any code change, run:
  ```powershell
  npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test }; if ($LASTEXITCODE -eq 0) { npm run build }
  ```
- If you ran `npm run build` and the user runs `npm run dev` next, clear `.next` (`Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue`) so webpack dev mode does not hit stale production chunk IDs (`__webpack_modules__[moduleId] is not a function`).
- Update `docs/FEATURE_MAP.md` and `docs/PROGRESS_TRACKER.md` whenever features are added, split, or removed.
- Commit in clean, single-feature segments and never push to `origin` unless the user asks.

## 5. Key Reference Files

- Feature lookup: `docs/FEATURE_MAP.md`
- Progress log: `docs/PROGRESS_TRACKER.md`
- Developer guides: `docs/guides/ARCHITECTURE.md`, `docs/guides/API.md`, `docs/guides/DATABASE.md`, `docs/guides/DEBUGGING.md`
- Full SDLC specs: `docs/README.md`
