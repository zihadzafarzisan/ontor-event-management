# MCP Connection & AI Tooling Guide

This guide explains how to connect Model Context Protocol (MCP) servers and AI developer tools to the Ontor Event Management workspace safely.

## 1. Current Workspace MCP Baseline

The Next.js application itself (`src/`) does **not** require any MCP server at runtime. MCP servers are optional developer-side tools connected inside your IDE or Antigravity environment to inspect databases, repositories, documentation, or live browser sessions while developing.

## 2. Recommended MCP Servers for This Project

| MCP Server | Use Case in Ontor Event Management | Access Scope |
| :--- | :--- | :--- |
| **PostgreSQL / Supabase / Neon MCP** | Inspect live tables (`Enquiry`, `Quotation`, `Booking`, `Payment`, `AuditLog`), check indexes, and debug slow queries | Prefer read-only credentials for production; read/write only on local or staging branches |
| **GitHub MCP** | Manage pull requests, review CI runs (`.github/workflows/ci.yml`), track issues, and inspect commit history | Repo-scoped token (`ontor-event-management`) |
| **Chrome DevTools / Playwright MCP** | Verify live UI rendering (`http://localhost:3000`), inspect console/network errors, run visual checks in EN/BN, and audit Lighthouse/a11y | Localhost & staging URLs |
| **Context7 / Docs MCP** | Look up up-to-date Next.js 15, React 19, Prisma 6, Tailwind CSS v4, and Zod documentation | Read-only public docs |
| **Vercel / Cloudflare MCP** | Inspect preview deployments, check edge logs (`sin1`), and manage DNS/SSL records during Phase 3 launch | Staging/Production project-scoped |

## 3. Example MCP Configuration (`mcp.json`)

Store MCP server configuration in your local user/IDE config directory (never commit API keys or tokens into this repository):

```json
{
  "mcpServers": {
    "postgres-local": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres",
        "postgresql://postgres:postgres@localhost:5432/ontor_events"
      ]
    },
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}
```

> **Windows Note:** Ensure `node` and `npx` are on your system `PATH`. If a client fails to launch `npx`, point `command` to `cmd.exe` with `["/c", "npx", "-y", "..."]`.

## 4. Security & Operational Rules for MCP Connections

1. **Zero secrets in Git:** Keep `.env.local` and any MCP tokens outside tracked files. `.gitignore` already excludes `.env*.local`.
2. **Environment separation:** Never connect a write-enabled database or deployment MCP to production while running exploratory or automated agent tasks.
3. **Human approval on destructive actions:** Require explicit confirmation before running schema drops, production deploys, DNS edits, or force pushes through an MCP tool.
4. **Restart after config edits:** After registering or updating an MCP server in your client settings, restart or reconnect the client and verify the server's tools appear before invoking them.
5. **CLI fallback:** If an MCP server is disconnected, fall back to standard local CLI tools (`npx prisma studio`, `npm test`, `git status`, `gh`).
