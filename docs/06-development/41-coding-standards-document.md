# Coding Standards Document — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DEV-041` |
| **Phase** | Phase 6 — Development |
| **Version** | `1.0.0` |
| **Status** | Mandatory for All Contributors |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [Frontend Dev Spec](./42-frontend-development-specification.md), [Backend Dev Spec](./43-backend-development-specification.md), [Branching Strategy](./45-version-control-branching-strategy.md) |

---

## 1. TypeScript Strict Mode Standards

`tsconfig.json` enforces `"strict": true` and `"noEmit": true` with path alias `"@/*": ["./src/*"]`. Every pull request must pass `npm run typecheck` with zero errors.

### Mandatory Rules

1. **Zero `any` Policy:** Never use explicit `any`. Use `unknown` with Zod parsing or explicit type guards. Exceptions require an inline `// eslint-disable-next-line` comment with a ticket ID and justification.
2. **Explicit Boundary Types:** Always declare explicit parameter and return types on exported functions, domain services, API helpers, and React component props interfaces.
3. **Prefer `interface` for Object Shapes, `type` for Unions/Aliases:** Consistent with `src/data/site.ts` (`export type Locale = "en" | "bn";`, `export interface VenueItem { ... }`).
4. **Discriminated Unions over Optional Flag Soup:** Model state cleanly (e.g., `VenueSelectionMode = "RECOMMEND" | "CURATED" | "OWN_VENUE" | "UNLISTED"` rather than four ambiguous booleans).
5. **No Non-Null Assertions (`!`) on Unchecked Data:** Narrow nullable values explicitly (`if (!service) notFound();`).
6. **Whole BDT Integer Convention:** Variables representing Bangladeshi Taka must include the `Bdt` suffix (`budgetBdt`, `unitPriceBdt`, `grandTotalBdt`) so currency units are unmistakable in code review.

---

## 2. React 19 & Next.js 15 App Router Conventions

### 2.1 Server vs Client Component Hygiene

* **Default to Server Components:** Do NOT add `"use client"` unless the file uses React hooks (`useState`, `useEffect`, `useContext`), browser APIs (`window`, `localStorage`), or DOM event handlers (`onClick`, `onSubmit`).
* **Push `"use client"` to the Leaves:** Wrap only interactive widgets (e.g., `GalleryFilter`, `EventPlanner`, `EnquiryModal`) as Client Components rather than making entire route pages client-rendered.
* **React 19 `params` & `searchParams`:** In Next.js 15, route `params` and `searchParams` are Promises. Server Components `await params`; Client Components unwrap with `React.use(params)` (as already implemented in `src/app/services/[slug]/page.tsx`).
* **Server-Only Guard:** Every file importing Prisma, Auth.js secrets, Resend, or R2 credentials MUST start with `import "server-only";` to guarantee build-time failure if accidentally imported by a Client Component.

### 2.2 Styling & Tailwind CSS v4 Rules

* **Use Brand Tokens Defined in `src/app/globals.css`:** Reference `bg-navy`, `text-gold`, `border-card-border`, `bg-ivory`, `text-teal`, `bg-notice-bg`, `text-notice-text`, `.section-container`, `.btn-gold`, `.btn-outline-navy`, `.heading-xl`, and `.heading-lg` instead of repeating raw hex values.
* **No Inline Styles for Static Layout:** Only use `style={{ ... }}` for genuinely dynamic values or bespoke CSS properties not cleanly expressible in utilities (e.g., `writingMode: "vertical-rl"` in `FloatingUI.tsx`).
* **Accessible Interactive Controls:** Always include `type="button"` on non-submit `<button>` elements, `aria-label` on icon-only buttons, and `rel="noopener noreferrer"` on `target="_blank"` links.

---

## 3. Naming & Directory Conventions

| Artifact Type | Convention | Example |
| :--- | :--- | :--- |
| React Component files | `PascalCase.tsx` | `EventPlanner.tsx`, `QuoteBuilder.tsx` |
| Non-component TS modules | `kebab-case.ts` | `quote-engine.ts`, `rate-limit.ts` |
| Next.js App Router special files | Lowercase reserved | `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `route.ts` |
| Custom React Hooks | `useCamelCase.ts` | `useDebounce.ts`, `usePlannerDraft.ts` |
| Zod Schemas & Inferred Types | `camelCaseSchema` / `PascalCaseInput` | `createEnquirySchema`, `CreateEnquiryInput` |
| Prisma Models & Columns | `PascalCase` models, `camelCase` fields mapped to `snake_case` SQL via `@map` / `@@map` | `model QuotationItem { @@map("quotation_items") }` |
| Constants | `SCREAMING_SNAKE_CASE` | `SITE_BRAND`, `MAX_UPLOAD_BYTES` |
| Bilingual Keys / Props | Explicit `En` / `Bn` suffix or `LocalizedText` (`{ en, bn }`) | `titleEn`, `titleBn`, `UI_COPY.heroTitle[locale]` |

---

## 4. Backend, Validation & Error Handling Standards

1. **Validate Every External Boundary with Zod:** Never read `await request.json()` directly into a service or Prisma query without `schema.safeParse()`.
2. **Throw Typed `AppError` in Services:** Domain services throw `new AppError(code, message, statusCode, details)`. Route handlers wrap execution in a shared `withApiHandler()` helper that catches `AppError`, `ZodError`, and Prisma known errors (`P2002` unique violation → `409`, `P2025` not found → `404`), attaches `X-Request-Id`, and logs cleanly.
3. **Never Leak Secrets or Stack Traces:** Production API error responses return only `{ error: { code, message, details?, requestId } }`.
4. **Always Scope Queries by Ownership:** Any query executed on behalf of a `CLIENT` must include `where: { id, userId: actor.id }` (not post-fetch filtering).

---

## 5. ESLint, Prettier & Formatting Configuration

### 5.1 ESLint (`eslint.config.mjs`)

Enforces:
* `next/core-web-vitals` and `next/typescript`
* `@typescript-eslint/no-explicit-any: "error"`
* `@typescript-eslint/consistent-type-imports: ["error", { "prefer": "type-imports" }]`
* `no-console: ["warn", { "allow": ["warn", "error"] }]` (use structured logger `src/lib/logger.ts` on server)
* Custom `no-restricted-imports` rule blocking `@prisma/client` inside `src/components/**`.

### 5.2 Prettier (`.prettierrc`)

```json
{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

### 5.3 Pre-Commit Enforcement (`lint-staged`)

```json
{
  "*.{ts,tsx}": ["eslint --max-warnings=0", "prettier --write"],
  "*.{json,md,css}": ["prettier --write"]
}
```

---

## 6. Conventional Commit Messages

All commits follow **Conventional Commits v1.0.0** enforced by Commitlint:

```text
<type>(<scope>): <imperative summary under 72 chars>

[optional body explaining WHY, not just WHAT]

[optional footer: Refs #123 / BREAKING CHANGE: ...]
```

| Allowed `type` | Allowed `scope` Examples | Valid Commit Example |
| :--- | :--- | :--- |
| `feat` | `planner`, `enquiry`, `quote`, `portal`, `admin`, `auth`, `cms`, `i18n`, `payments` | `feat(quote): add per-guest BDT line calculation and VAT rounding` |
| `fix` | Any module scope | `fix(planner): preserve selected venue when toggling en/bn locale` |
| `refactor` | Any module scope | `refactor(services): convert ServiceDetailPage to RSC with client CTA island` |
| `docs` | `arch`, `api`, `setup` | `docs(api): document Idempotency-Key contract for enquiry submissions` |
| `test` | `unit`, `e2e`, `api` | `test(quote): add edge-case unit tests for discount cap and advance rounding` |
| `chore` / `ci` / `perf` / `security` | `deps`, `prisma`, `csp` | `security(headers): enforce nonce-based CSP in Next.js middleware` |
