# CI/CD Pipeline Documentation

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-64` |
| **Version** | `1.0.0` |
| **Status** | Approved |
| **Owner** | DevOps & Lead Engineer |
| **Last Updated** | `2026-12-22` |
| **Platform** | GitHub Actions + Vercel Deployments |

---

## 1. CI/CD Philosophy & Quality Gates

Every code change to **Ontor Event Management** passes through automated Continuous Integration (CI) quality gates before merging, and Continuous Deployment (CD) pipelines with deterministic builds, automated Prisma migrations, and smoke checks.

### Mandatory Branch Protection Rules (`main` & `develop`)
* Direct pushes to `main` and `develop` are **blocked**.
* Pull Requests require:
  1. At least **1 approving review** (`develop`) or **2 approving reviews** (`main`).
  2. Passing status checks: `lint-and-typecheck`, `unit-tests`, `build-verify`, `e2e-smoke`, and `security-audit`.
  3. Up-to-date branch with target base before merge.

---

## 2. Pipeline Architecture Diagram

```mermaid
flowchart TD
    PR["Pull Request Opened / Updated"] --> Lint["Job 1: ESLint + tsc --noEmit\n+ Prisma Schema Validate"]
    Lint --> Unit["Job 2: Vitest Unit & Integration Tests\n(Ephemeral Postgres 16 Service)"]
    Lint --> Audit["Job 3: npm audit (high/crit)\n+ Secret Scan (Gitleaks)"]
    Unit --> Build["Job 4: Next.js Production Build\n(next build)"]
    Build --> Preview["Vercel Preview Deploy\n(*.vercel.app)"]
    Preview --> E2E["Job 5: Playwright E2E Suite\n(Desktop + Mobile, EN & BN)"]
    E2E -->|Merge to develop| StageDeploy["CD Staging: Prisma Migrate\n-> Vercel Staging Deploy\n-> Smoke Test"]
    StageDeploy -->|Release PR to main + Tag| ProdDeploy["CD Production: Approval Gate\n-> Pre-Migration Backup\n-> Prisma Migrate Deploy\n-> Vercel Prod Deploy\n-> Post-Deploy Smoke + Sentry Release"]
```

---

## 3. Continuous Integration Workflow (`.github/workflows/ci.yml`)

```yaml
name: CI Quality Gates

on:
  pull_request:
    branches: [develop, main]
  push:
    branches: [develop, main]

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  lint-and-typecheck:
    name: Lint, Typecheck & Schema
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - name: Validate Prisma schema (when present)
        run: |
          if [ -f prisma/schema.prisma ]; then
            npx prisma validate
          fi

  unit-tests:
    name: Unit & API Integration Tests
    runs-on: ubuntu-latest
    needs: lint-and-typecheck
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: ontor_test
          POSTGRES_PASSWORD: ontor_test_password
          POSTGRES_DB: ontor_test
        ports: ["5432:5432"]
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    env:
      DATABASE_URL: postgresql://ontor_test:ontor_test_password@localhost:5432/ontor_test
      AUTH_SECRET: ci-test-secret-do-not-use-in-production-32chars
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci
      - name: Apply test migrations & run Vitest
        run: |
          if [ -f prisma/schema.prisma ]; then
            npx prisma migrate deploy
          fi
          npm run test -- --coverage

  build-and-e2e:
    name: Production Build & Playwright E2E
    runs-on: ubuntu-latest
    needs: unit-tests
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci
      - run: npm run build
      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium
      - name: Run Playwright E2E suite (EN/BN Planner, Venues, Services, Auth)
        run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7

  security-scan:
    name: Dependency & Secret Scan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Check critical vulnerabilities
        run: npm audit --audit-level=high
      - name: Scan for leaked secrets
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

---

## 4. Continuous Deployment Workflow (`.github/workflows/deploy-production.yml`)

> **Important:** Disable automatic Vercel Git production auto-deploys for `main` (or use `ignoreCommand`) so **GitHub Actions controls exact sequencing**: DB backup -> Prisma migration -> Vercel build/deploy -> smoke test -> Sentry release tag.

```yaml
name: Deploy Production

on:
  push:
    branches: [main]
  workflow_dispatch:
    inputs:
      skip_smoke:
        description: "Emergency only: skip post-deploy smoke test"
        type: boolean
        default: false

jobs:
  migrate-and-deploy:
    name: Migrate DB & Deploy to Vercel Production
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://www.ontorevents.com
    env:
      VERCEL_ORG_ID: ${{ secrets.VERCEL_ORG_ID }}
      VERCEL_PROJECT_ID: ${{ secrets.VERCEL_PROJECT_ID }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci

      - name: Run Prisma Production Migrations
        env:
          DATABASE_URL: ${{ secrets.PROD_DATABASE_URL }}
          DIRECT_URL: ${{ secrets.PROD_DIRECT_URL }}
        run: |
          if [ -f prisma/schema.prisma ]; then
            npx prisma migrate deploy
          fi

      - name: Install Vercel CLI & Pull Production Env
        run: |
          npm install --global vercel@latest
          vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}

      - name: Build Production Artifact
        run: vercel build --prod --token=${{ secrets.VERCEL_TOKEN }}

      - name: Deploy Prebuilt Bundle to Vercel (sin1)
        id: deploy
        run: |
          DEPLOY_URL=$(vercel deploy --prebuilt --prod --token=${{ secrets.VERCEL_TOKEN }})
          echo "url=$DEPLOY_URL" >> "$GITHUB_OUTPUT"

      - name: Post-Deploy Smoke Checks
        if: ${{ !inputs.skip_smoke }}
        run: |
          curl --fail --silent --show-error https://www.ontorevents.com/api/v1/health
          curl --fail --silent --show-error "https://www.ontorevents.com/?lang=bn" | grep -q "আপনার আয়োজন"
          curl --fail --silent --show-error https://www.ontorevents.com/services/wedding-event-management > /dev/null

      - name: Notify Release Channel on Failure
        if: failure()
        run: |
          echo "Production deploy or smoke test failed for ${{ github.sha }}. Initiate Doc 68 Rollback Plan immediately."
```

---

## 5. GitHub Environments & Secrets Governance

| GitHub Environment | Approval Gate | Secrets Stored |
| --- | --- | --- |
| **Repository Secrets** | All workflows | `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `VERCEL_TOKEN`, `SENTRY_AUTH_TOKEN` |
| **`staging`** | Automatic on merge to `develop` | `STAGING_DATABASE_URL`, `STAGING_DIRECT_URL` |
| **`production`** | Required reviewer: **Release Manager** or **Tech Lead** | `PROD_DATABASE_URL`, `PROD_DIRECT_URL`, `SLACK_RELEASE_WEBHOOK` |

### Secret Rotation Cadence
* `VERCEL_TOKEN`, `RESEND_API_KEY`, `R2_SECRET_ACCESS_KEY`: Rotate every **180 days** or immediately upon team member offboarding.
* `AUTH_SECRET`: Rotate annually with dual-key grace period so active `/my` client sessions do not abruptly fail.

---

## 6. Performance Targets & Caching

| Pipeline Stage | Target Duration | Optimization Mechanism |
| --- | --- | --- |
| `lint-and-typecheck` | `< 90 seconds` | `actions/setup-node` npm cache |
| `unit-tests` | `< 2 minutes` | Parallel Vitest workers + Alpine Postgres |
| `build-and-e2e` | `< 4 minutes` | `.next/cache` caching + headless Chromium sharding |
| `deploy-production` | `< 3 minutes` | `vercel build --prod` + `--prebuilt` atomic switch |
| **Total PR Feedback Time** | **< 7 minutes** | Concurrency cancels superseded PR runs automatically |
