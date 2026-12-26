# Debugging Files & Tools Guide

Practical troubleshooting playbook for the exact errors, diagnostic tools, and inspection paths in Ontor Event Management.

## 1. Common Issues & Exact Fixes

### A. `Runtime TypeError: __webpack_modules__[moduleId] is not a function`
- **Cause:** Running `npm run build` (or bulk file edits across `src/`) while `npm run dev` is already running overwrites `.next` and invalidates webpack dev chunk IDs.
- **Fix (PowerShell):**
  1. Stop the running `next dev` server (`Ctrl+C`).
  2. Clear `.next` and restart fresh:
     ```powershell
     Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
     npm run dev
     ```
  3. Hard-refresh the browser (`Ctrl+Shift+R`).

### B. `npx prisma validate` Fails With Missing `DATABASE_URL`
- **Cause:** `prisma/schema.prisma` references `env("DATABASE_URL")`.
- **Fix:** Pass a placeholder or real connection string in your shell session before validating:
  ```powershell
  $env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ontor_events?schema=public"
  npx prisma validate
  ```
  Note: `npm run db:generate` (`npx prisma generate`) does not require a live database.

### C. PowerShell 5.1 Command Chaining Errors (`&&` not recognized)
- **Cause:** Windows PowerShell 5.1 does not support `&&` or `||`.
- **Fix:** Use `;` and check `$LASTEXITCODE`:
  ```powershell
  npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test }
  ```

### D. Port `3000` Already in Use
- **Check what owns port 3000:**
  ```powershell
  Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object LocalPort, State, OwningProcess
  ```
- **Run on another port:** `npx next dev -p 3005`, or stop the old PID with `Stop-Process -Id <PID> -Force`.

### E. Memory Store Resets on Full Server Restart
- **Cause:** When `DATABASE_URL` is unset, data lives on `globalThis` inside the Node process. Hot reloads preserve it, but stopping and restarting `npm run dev` resets back to the pre-seeded demo state.
- **Fix:** Set a real PostgreSQL `DATABASE_URL` in `.env.local` and run `npm run db:push; npm run db:seed`.

### F. `401 Unauthorized` or `403 Forbidden` on `/api/v1/admin/*` or `/api/v1/quotations/[id]/pdf`
- **Cause:** Missing `ontor_session` cookie, signed in as `CLIENT` instead of `ADMIN`, or requesting a resource owned by a different user.
- **Fix:** Check `GET /api/v1/me` in DevTools Network tab to confirm active `role` and `id`, or sign in at `/admin` with `admin@ontorevents.com` / `OntorAdmin123!`.

## 2. Built-In Diagnostic Files & Endpoints

| Tool / File | How to Use It |
| :--- | :--- |
| `GET /api/v1/health` | Confirms server liveness and active DB mode (`postgresql` vs `memory`) |
| `GET /api/v1/me` | Inspects the decoded JWT session (`id`, `email`, `role`, summary counts) |
| `X-Request-Id` response header | Returned on every `/api/v1/*` response for correlating client errors with server logs |
| `src/server/notifications/email.ts` (`getDevEmailOutbox()`) | Inspects locally captured emails when `RESEND_API_KEY` is unset |
| `src/server/notifications/whatsapp.ts` (`getDevWhatsAppLog()`) | Inspects locally captured WhatsApp template payloads when Meta credentials are unset |
| `/pay/sandbox/[txId]` | Interactive checkout simulator for testing webhook success, failure, and cancel flows |
| `/admin` -> `Governance & Audit` | Inspects `AuditLog` entries created by Venue, Vendor, and User mutations |
| `npx prisma studio` | Visual database table browser when `DATABASE_URL` points to PostgreSQL |

## 3. Recommended Local Debug Tools

- **Vitest Watch Mode:** `npx vitest` (re-runs unit tests live as you edit `src/server/**`).
- **One-Off TS Scripts:** `npx tsx <script.ts>` (already installed in `devDependencies` for testing repository or generator functions directly without booting Next.js).
- **Chrome DevTools:**
  - **Application -> Cookies:** Verify `ontor_session` (HTTP-only) and `ontor_locale` (`en` / `bn`).
  - **Network -> Fetch/XHR:** Inspect standardized `{ data, meta }` / `{ error }` JSON envelopes and `X-Request-Id`.
- **Client-Server Import Leak Check (PowerShell):** Ensure no client component accidentally imports server-only modules:
  ```powershell
  Get-ChildItem src/components,src/features,src/app -Recurse -File -Include *.ts,*.tsx |
    Where-Object { $_.FullName -notmatch '\\api\\' } |
    Select-String -Pattern '@/server/|prisma|bcryptjs|jose'
  ```
