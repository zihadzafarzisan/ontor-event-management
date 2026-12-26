# Feature Development Playbook

Ontor Event Management uses a feature-separated structure so any feature can be added, modified, toggled off, or deleted cleanly without risking unrelated parts of the site.

## 1. Where Every Piece Lives

| Concern | Location | Naming Convention |
| :--- | :--- | :--- |
| Feature toggle | `src/features/feature-flags.ts` | `FEATURES.<camelCaseFlag>` |
| Homepage section | `src/features/home/<Name>.tsx` | Composed in `src/components/HomeClient.tsx` |
| Client Portal feature | `src/features/portal/<sub-area>/<Name>.tsx` | Composed in `src/components/portal/ClientPortalDashboard.tsx` |
| Admin Console feature | `src/features/admin/<sub-area>/<Name>.tsx` | Composed in `src/components/admin/AdminDashboard.tsx` |
| Standalone feature | `src/features/<domain>/<Name>.tsx` | Mounted by `src/app/<route>/page.tsx` |
| Static bilingual data | `src/data/<domain>.ts` | Re-exported in `src/data/site.ts` |
| Zod validation schema | `src/server/validators/schemas.ts` | Export `<action>Schema` |
| Domain repository | `src/server/repositories/<domain>.repo.ts` | Re-exported in `src/server/data/store.ts` (if shared) |
| API Route Handler | `src/app/api/v1/<resource>/route.ts` | Versioned `/api/v1/*`, uses `ok()` / `fail()` |
| Unit tests | `tests/unit/<domain>.test.ts` | Vitest suite (`npm test`) |
| Feature registry doc | `docs/FEATURE_MAP.md` | Keep updated on every add/remove |

## 2. Step-by-Step: Adding a New Feature

1. **Add a feature flag** in `src/features/feature-flags.ts` (default `true`).
2. **Define Zod validation** in `src/server/validators/schemas.ts` (or in the route if strictly scoped).
3. **Create a domain repository** at `src/server/repositories/<feature>.repo.ts` supporting both Prisma (`isDatabaseConfigured()`) and a `globalThis.__ontor<Feature>` memory fallback.
4. **Add the API route** under `src/app/api/v1/<feature>/route.ts`:
   - Enforce rate limiting on public mutations via `checkRateLimit()`.
   - Enforce `getSessionFromCookies()`, `hasMinRole()`, and `canAccessResource()` on protected routes.
   - Return `ok(data, status)` or `fail(code, message, status, details)`.
   - Remember Next.js 15 dynamic `params` are Promises (`const { id } = await context.params`).
5. **Create isolated UI components** under `src/features/<area>/`:
   - Support both `en` and `bn` via `useLocale()`.
   - Use Tailwind v4 tokens (`bg-navy`, `text-gold`, `text-teal`, `bg-ivory`, `border-card-border`, `.btn-gold`).
   - Keep components focused (aim for under 350 lines; split sub-panels into sub-folders if a component grows).
6. **Mount the component** behind `FEATURES.<flag>` in its parent shell (`HomeClient`, `ClientPortalDashboard`, `AdminDashboard`, or route `page.tsx`).
7. **Write unit tests** under `tests/unit/` for pure logic, pricing, parsers, validators, or RBAC rules.
8. **Update documentation:** Add one row to `docs/FEATURE_MAP.md` and check off the item in `docs/PROGRESS_TRACKER.md`.
9. **Commit in its own segment:**
   ```powershell
   git add src/features/<feature>/ src/app/api/v1/<feature>/ src/server/repositories/<feature>.repo.ts
   git commit -m "feat(<feature>): add <concise description>"
   ```

## 3. Disabling or Discarding a Feature

- **Disable immediately (reversible):** Flip its flag to `false` in `src/features/feature-flags.ts`.
- **Discard permanently:**
  1. Look up its exact files in `docs/FEATURE_MAP.md`.
  2. Delete the component file(s) in `src/features/` and remove its import from the parent shell.
  3. Delete its unused route under `src/app/api/v1/` and repository under `src/server/repositories/`.
  4. Remove its flag from `src/features/feature-flags.ts` and its row from `docs/FEATURE_MAP.md`.
  5. Run `npm run typecheck; npm test; npm run build` to verify zero dangling references.
