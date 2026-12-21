# StackBot AI

Restrained, editorial product landing page, interactive AI tool discovery workspace, and full-stack authentication system built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Auth.js v5, Prisma, Resend + React Email, and Upstash Ratelimit.

## Architecture

- `src/app/` — App Router entry (`page.tsx`, auth routes `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, protected routes `/account`, `/dashboard`, `/stacks/saved`, and `/api/*`).
- `src/auth.config.ts` & `src/auth.ts` — Auth.js v5 (Credentials + Google OAuth, JWT session versioning for immediate multi-device revocation, `httpOnly`/`SameSite=Lax` cookies).
- `src/middleware.ts` — Edge route protection for `/account`, `/dashboard`, `/stacks/saved` and guest redirects on `/login` and `/signup`.
- `src/lib/` — `prisma.ts`, `password.ts` (Node.js `crypto.scrypt`), `tokens.ts` (SHA-256 hashed single-use tokens), `email.ts` (provider-agnostic Resend wrapper), `rate-limit.ts` (Upstash Redis + dev in-memory fallback), `security.ts` (strict same-origin `callbackUrl` & CSRF origin checks), `validation.ts` (Zod schemas), and `data.ts`.
- `src/emails/` — React Email templates (`VerifyEmail`, `WelcomeEmail`, `ResetPasswordEmail`, `PasswordChangedEmail`, `ExistingAccountEmail`) with plain-text fallbacks and dark-mode support.
- `prisma/` — `schema.prisma` (SQLite dev fallback) and `schema.postgresql.prisma` (production PostgreSQL).
- `data/` — Typed mock JSON datasets (`tools.json`, `launches.json`, `stacks.json`, `orbitTools.ts`).

## Local Setup

```bash
npm install
cp .env.example .env
# Generate AUTH_SECRET with: npx auth secret
npx prisma generate
npx prisma migrate dev --name init_auth
npm run dev
```

Without `RESEND_API_KEY`, all verification and reset emails (including clickable action URLs) print cleanly to the server console. Without `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`, rate limiting and 5-attempt login lockouts run via an in-memory sliding window.

## Creating a Resend API Key & Verifying Your Sending Domain (SPF / DKIM)

1. Sign in at [resend.com](https://resend.com), open **API Keys → Create API Key**, and copy the `re_...` key into `RESEND_API_KEY` in `.env`.
2. Open **Domains → Add Domain** (e.g., `stackbot.ai` or `mail.yourdomain.com`).
3. Add the DNS records Resend provides to your DNS provider (Cloudflare, Route 53, Namecheap, etc.):
   - **DKIM (`TXT` records):** Resend supplies `resend._domainkey` (or 3 CNAME/TXT records) so mail servers cryptographically verify your sender identity.
   - **SPF (`TXT` / `MX` record on send subdomain):** Authorizes Resend/Amazon SES IPs to send on your domain's behalf (usually on `send.<yourdomain>`).
   - **DMARC (`TXT` on `_dmarc.<yourdomain>`):** Start with `v=DMARC1; p=none; rua=mailto:dmarc@yourdomain.com`, then move to `p=quarantine` once verified.
4. Click **Verify DNS Records** in Resend, then set `EMAIL_FROM="StackBot AI <no-reply@yourdomain.com>"`.

## Setting Up Google OAuth Credentials

1. Go to [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
2. Configure the **OAuth consent screen** (External or Internal, add app name and authorized domain).
3. Click **Create Credentials → OAuth client ID → Web application**:
   - **Authorized JavaScript origins:** `http://localhost:3000` (local) and `https://your-domain.com` (prod).
   - **Authorized redirect URIs:**
     - `http://localhost:3000/api/auth/callback/google`
     - `https://your-domain.com/api/auth/callback/google`
4. Copy the Client ID and Client Secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

## Testing

```bash
npm test         # Vitest unit tests (tokens, scrypt, rate limits, callbackUrl, Zod)
npm run test:e2e # Playwright E2E auth flows (install browsers once: npx playwright install chromium)
npm run lint
npm run build
```

## Production Deployment (Vercel + PostgreSQL)

1. Provision PostgreSQL (Neon, Supabase, or Railway) and Upstash Redis.
2. Point `DATABASE_URL` to PostgreSQL, then run:
   ```bash
   npx prisma generate --schema=prisma/schema.postgresql.prisma
   npx prisma migrate deploy --schema=prisma/schema.postgresql.prisma
   ```
3. Set all variables from `.env.example` in your hosting provider (`AUTH_URL` and `APP_URL` set to your `https://` domain, `AUTH_SECRET` generated with `openssl rand -base64 32`).
4. Deploy with `npm run build` / `npm run start`.

## Swapping Mock Catalog Data for a Live API

All catalog UI components read through `src/lib/data.ts`. Keep the interfaces in `src/types/stackbot.ts` unchanged and replace the synchronous JSON readers in `src/lib/data.ts` with `fetch()` calls against your backend endpoints.
