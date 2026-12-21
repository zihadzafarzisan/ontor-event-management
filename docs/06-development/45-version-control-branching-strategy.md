# Version Control & Branching Strategy — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-VCS-045` |
| **Phase** | Phase 6 — Development |
| **Version** | `1.0.0` |
| **Status** | Mandatory for All Contributors |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Repository** | `ontor-event-management` (Git / GitHub) |
| **Related Docs** | [Development Roadmap](./40-development-roadmap.md), [Coding Standards](./41-coding-standards-document.md), [Dev Environment Setup](./46-development-environment-setup-guide.md) |

---

## 1. Branching Model (Pragmatic GitFlow for Web Releases)

Ontor Event Management uses a streamlined **two-long-lived-branch model** (`main` and `develop`) paired with short-lived topic branches (`feature/*`, `fix/*`, `hotfix/*`, `docs/*`, `chore/*`). This balances fast daily integration onto `staging.ontorevents.com` with strictly controlled, auditable production releases on `ontorevents.com`.

```mermaid
gitGraph
    commit id: "v0.1.0-scaffold"
    branch develop
    checkout develop
    commit id: "sprint-0-prisma"
    branch feature/planner-api
    checkout feature/planner-api
    commit id: "feat(enquiry): api & zod"
    commit id: "test(enquiry): integration"
    checkout develop
    merge feature/planner-api id: "PR #12 squash"
    branch release/v1.0.0
    checkout release/v1.0.0
    commit id: "chore: version & QA fixes"
    checkout main
    merge release/v1.0.0 id: "v1.0.0" tag: "v1.0.0"
    checkout develop
    merge release/v1.0.0
    checkout main
    branch hotfix/bdt-rounding
    commit id: "fix(quote): advance rounding"
    checkout main
    merge hotfix/bdt-rounding id: "v1.0.1" tag: "v1.0.1"
    checkout develop
    merge hotfix/bdt-rounding
```

---

## 2. Branch Definitions & Lifecycle Rules

| Branch Pattern | Base Branch | Merges Into | Deployment Target | Lifetime & Rules |
| :--- | :--- | :--- | :--- | :--- |
| `main` | — | — | **Production** (`ontorevents.com`) | Always deployable. Protected; direct pushes forbidden. Accepts PRs only from `release/*`, `develop` (coordinated release), or `hotfix/*`. |
| `develop` | `main` | `release/*` → `main` | **Staging** (`staging.ontorevents.com`) | Primary integration branch. Protected; requires passing CI + PR approval. |
| `feature/<ticket>-<slug>` | `develop` | `develop` | Ephemeral PR Preview | Short-lived (`1–5 days`). Example: `feature/oem-104-quote-builder`. Deleted automatically on merge. |
| `fix/<ticket>-<slug>` | `develop` | `develop` | Ephemeral PR Preview | Non-urgent bug fixes discovered in dev/staging. Example: `fix/oem-118-bn-modal-scroll`. |
| `hotfix/<ticket>-<slug>` | `main` | `main` **and** `develop` | Preview → Production | Urgent production P0/P1 fixes only. Must back-merge into `develop` immediately after production deploy. |
| `release/vX.Y.Z` | `develop` | `main` **and** `develop` | Staging UAT | Created at sprint freeze for final QA, release notes, and version bump. No new features added. |
| `docs/<slug>` | `develop` (or `main` for doc-only repo phases) | Same base | Preview | Documentation updates only. |

---

## 3. Pull Request & Code Review Governance

### 3.1 Branch Protection Rules (GitHub)

* **`main`:**
  * Require Pull Request before merging (**2 approvals** for release/architecture changes; **1 approval** from Tech Lead for hotfixes).
  * Require conversation resolution before merging.
  * Require signed commits (recommended) and up-to-date branch before merge.
  * Required CI checks: `typecheck`, `lint`, `unit-tests`, `build`, `prisma-validate`, `playwright-smoke`.
  * Block force pushes and branch deletion.
* **`develop`:**
  * Require Pull Request with at least **1 approving review** (CODEOWNERS enforced on `prisma/`, `src/lib/auth/`, `src/lib/pricing/`, and `src/middleware.ts`).
  * Required CI checks: `typecheck`, `lint`, `unit-tests`, `build`, `prisma-validate`.

### 3.2 Merge Strategy

| Target | Strategy | Rationale |
| :--- | :--- | :--- |
| `feature/*`, `fix/*`, `docs/*` → `develop` | **Squash and Merge** | Keeps `develop` history clean, atomic, and revertible with one conventional commit per PR. |
| `release/*` or `hotfix/*` → `main` | **Merge Commit (no fast-forward)** | Preserves exact release/hotfix boundaries for semantic tags and audit traceability. |

### 3.3 Mandatory Pull Request Checklist

Every PR must use `.github/pull_request_template.md` and confirm:
1. Scope is focused (`<= 500` net lines changed unless auto-generated lockfile/migration/docs).
2. Bilingual (`en` & `bn`) UI copy verified with screenshots attached for UI changes.
3. Database migrations (`prisma/migrations/*`) are backward-compatible (expand-and-contract pattern—never drop/rename columns in the same deploy that code stops reading them).
4. RBAC and Zod validation tests added for any new endpoint or Server Action.
5. Zero `.env`, API keys, or real client PII committed.

---

## 4. Semantic Versioning & Release Tagging

Releases follow **Semantic Versioning (`vMAJOR.MINOR.PATCH`)** using annotated Git tags on `main`:

* **`v0.1.0`:** Initial Next.js 15 frontend scaffold (current `package.json`).
* **`v1.0.0`:** Phase 1 MVP Production Launch (Storefront, `#planner`, Enquiries, BDT Quotations + PDF, `/my` Client Portal, `/admin` Dashboard, Offline Advance Payments).
* **`v1.x.0`:** Backward-compatible Phase 1 enhancements (e.g., `v1.1.0` enhanced CSV guest import).
* **`v2.0.0`:** Phase 2 Growth Launch (SSLCommerz/bKash/Nagad online payments, WhatsApp Cloud API, Google Places).
* **`vX.Y.Z` Patch (`Z`):** Production hotfixes (`v1.0.1`).

### Tagging & Release Procedure

```powershell
# Executed by Release Manager after PR merges into main
git checkout main
git pull origin main
git tag -a v1.0.0 -m "Release v1.0.0: Ontor Event Management Phase 1 MVP"
git push origin v1.0.0
```

Pushing an annotated `v*.*.*` tag automatically generates GitHub Release Notes from Conventional Commits (`feat`, `fix`, `security`, `perf`) and triggers the production deployment pipeline.

---

## 5. Database Migration Safety Rules

1. **Never edit an already-merged migration file.** Always create a forward corrective migration.
2. **Expand-and-Contract for Zero-Downtime Deploys:**
   * Step 1 PR: Add new nullable column / table and dual-write.
   * Step 2 PR: Backfill data and switch reads to new column.
   * Step 3 PR: Drop deprecated column in a subsequent release.
3. **Migration Review Gate:** Any PR touching `prisma/schema.prisma` automatically requests review from `@tech-lead` via `.github/CODEOWNERS`.
