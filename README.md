# StackBot AI

**Verified AI tools & real free-tier limits — updated automatically every day.**

Live Demo: **https://stackbot-zeta.vercel.app**

---

## Core Features

- **90+ Curated & Auto-Discovered AI Tools** — Browse by category, search by use case, and jump directly to official websites with verified links and reliable icons.
- **Real Free-Tier Tracking** — Clear free/limited/paid status, real quota summaries, and instant **Free tier only** filtering.
- **Daily Auto-Sync Pipeline** — Discovers newly trending open-source AI tools automatically, filters out low-quality entries, deduplicates by normalized slug and URL, and publishes directly to production MySQL.
- **Interactive Stack Builder** — Assemble ready-to-use multi-tool workflows for coding, video, audio, research, design, and automation.
- **Automated Auth & Gmail SMTP Emails** — Full authentication powered by Auth.js v5 + PostgreSQL (email verification, password reset, multi-device session revocation) with React Email templates sent via Nodemailer and Gmail SMTP.
- **Social-Ready SEO** — Dynamic 1200×630 Open Graph preview image, `sitemap.xml`, and `robots.txt` built directly with the Next.js App Router.

---

## Architecture Overview

| Layer | Technology | Hosting |
| --- | --- | --- |
| **Main Web App (`stackbot-ai/`)** | Next.js 14 (App Router), TypeScript, Tailwind CSS, Auth.js v5 | Vercel |
| **Auth Database** | PostgreSQL + Prisma (`schema.postgresql.prisma`) | Railway |
| **Tools Catalog API (`stackatlas-ai/backend/`)** | Express.js + MySQL (`stackatlas_ai`) + Gemini recommender | Railway |
| **Daily Auto-Sync** | Vercel Cron (`/api/cron/sync-tools`, `0 5 * * *`) + GitHub Actions (`discover-tools.yml`, `sync-tools.yml`) | Vercel / GitHub |
| **Transactional Email** | Nodemailer (Gmail SMTP) + `@react-email/render` | Gmail App Password |

### Repository Layout

```text
stackbot-ai/                 # Main Next.js 14 user-facing app (Vercel)
stackatlas-ai/backend/       # Express + MySQL tools & recommender API (Railway)
stackatlas-ai/database/      # MySQL schema and seed SQL
stackatlas-ai/frontend/      # Admin & catalog companion UI
backend/                     # Scripts and catalog JSON used by GitHub Actions
.github/workflows/           # Automated tool discovery & sync workflows
```

---

## Local Setup

### 1. Run the Main Web App (`stackbot-ai/`)

```bash
cd stackbot-ai
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init_auth
npm run dev
```

Open `http://localhost:3000`.

*(For production PostgreSQL builds, `npm run build` runs `prisma generate --schema=prisma/schema.postgresql.prisma && next build` automatically.)*

### 2. Run the Tools API (`stackatlas-ai/backend/`)

```bash
cd stackatlas-ai/backend
npm install
cp .env.example .env
npm run dev
```

Health check: `GET http://localhost:4000/api/health`.

---

## Required Environment Variables

> Never commit real secret values or `.env` files.

### `stackbot-ai/` (Vercel)

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Railway PostgreSQL connection string (`postgresql://...`) |
| `AUTH_SECRET` | Random 32-byte secret for Auth.js v5 (`npx auth secret`) |
| `AUTH_URL` | Public site URL (e.g. `https://stackbot-zeta.vercel.app`) |
| `APP_URL` | Canonical origin for email links, OG metadata, sitemap, and robots |
| `STACKATLAS_API_URL` | Express backend URL (`https://<your-railway-domain>`) |
| `ADMIN_API_KEY` | Must match backend `ADMIN_API_KEY` for `/api/cron/sync-tools` |
| `CRON_SECRET` | Bearer secret used by Vercel Cron to authorize `/api/cron/sync-tools` |
| `GMAIL_USER` | Gmail address used for SMTP transactional email |
| `GMAIL_APP_PASSWORD` | 16-character Google App Password (requires 2-Step Verification) |
| `EMAIL_FROM` | Optional sender header (defaults to `StackBot AI <GMAIL_USER>`) |
| `GOOGLE_CLIENT_ID` | Optional — enables Google OAuth sign-in |
| `GOOGLE_CLIENT_SECRET` | Optional — enables Google OAuth sign-in |
| `UPSTASH_REDIS_REST_URL` | Optional — distributed rate limiting (falls back to in-memory in dev) |
| `UPSTASH_REDIS_REST_TOKEN` | Optional — Upstash Redis token |

### `stackatlas-ai/backend/` (Railway)

| Variable | Description |
| --- | --- |
| `NODE_ENV` | Set to `production` on Railway |
| `PORT` | Server port (defaults to `4000`) |
| `ALLOWED_ORIGIN` | Comma-separated allowed frontend origins |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection credentials (`DB_NAME=stackatlas_ai`) |
| `DB_SSL` | `true` for TLS cloud MySQL providers |
| `GEMINI_API_KEY` | Gemini API key for stack recommendations & tool discovery |
| `ADMIN_API_KEY` | Strong random hex key protecting `/api/admin/*` |

---

## Contributing & Feedback

Found a great AI tool or an outdated free-tier limit?

- [Suggest a tool](https://github.com/AnkurKewat/Stackbot/issues/new?title=Tool%20suggestion%3A%20&labels=tool-suggestion)
- [Report an outdated free tier](https://github.com/AnkurKewat/Stackbot/issues/new?title=Outdated%20free%20tier%3A%20&labels=free-tier-update)
