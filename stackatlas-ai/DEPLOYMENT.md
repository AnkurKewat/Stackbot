# Deployment checklist

Target setup: **MySQL on Railway**, **Express API on Railway (or Render)**, **Next.js on Vercel**.
Render does not offer managed MySQL, so if you use Render for the API, keep the database on Railway or Aiven.

Repo layout assumed: `database/`, `backend/`, `frontend/`.

## 0. Before you deploy

```bash
# Frontend must build cleanly (type and lint errors fail Vercel builds)
cd frontend && npm install && npm run build && npm run lint

# Backend: generate and commit the lockfile
cd ../backend && npm install
```

Add a root `.gitignore` containing at least `node_modules/`, `.next/`, `.env`, `.env.local`. Never commit real secrets.

## 1. MySQL on Railway

1. Railway: **New Project → Provision MySQL**. Note the service name (default `MySQL`).
2. Cloud databases already exist (default name `railway`), so strip the `CREATE DATABASE` and `USE` lines from the SQL files:

   ```bash
   for f in schema seed_extra; do
     sed '/^CREATE DATABASE/d;/^USE /d' database/$f.sql > database/$f.cloud.sql
   done
   ```

3. Load the data through Railway's **public** TCP proxy (MySQL service → *Connect* → *Public Network*):

   ```bash
   mysql -h <PUBLIC_HOST> -P <PUBLIC_PORT> -u root -p railway < database/schema.cloud.sql
   mysql -h <PUBLIC_HOST> -P <PUBLIC_PORT> -u root -p railway < database/seed_extra.cloud.sql
   ```

   (Windows PowerShell has no `<` redirection: open `mysql ...` interactively and run `source database/schema.cloud.sql;`.)

4. Verify: `SELECT COUNT(*) FROM tools;` returns 28, and `tool_tasks` returns 48.

**Aiven instead?** Connect with `--ssl-mode=REQUIRED --ssl-ca=ca.pem`, and give the backend `DB_SSL=true` plus `DB_SSL_CA` (paste the PEM; `\n` line breaks are accepted).

## 2. Express API

### Option A: Railway (same project as the database)

1. **New Service → GitHub Repo**. In *Settings*: **Root Directory** = `backend`. Build and start are detected from `package.json` (`npm start`).
2. *Variables* (the `${{MySQL.*}}` references use the private network; replace `MySQL` with your service name):

   | Variable | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `DB_HOST` | `${{MySQL.MYSQLHOST}}` |
   | `DB_PORT` | `${{MySQL.MYSQLPORT}}` |
   | `DB_USER` | `${{MySQL.MYSQLUSER}}` |
   | `DB_PASSWORD` | `${{MySQL.MYSQLPASSWORD}}` |
   | `DB_NAME` | `${{MySQL.MYSQLDATABASE}}` |
   | `DB_SSL` | `false` |
   | `GEMINI_API_KEY` | your key |
   | `GEMINI_MODEL` | `gemini-3.8-flash` |
   | `ADMIN_API_KEY` | output of `openssl rand -hex 32` |
   | `AUTO_SYNC_ENABLED` | `true` (optional, enables 24h discovery cron) |
   | `AUTO_PUBLISH_SYNC` | `true` (optional, auto-publishes synced tools) |
   | `ALLOWED_ORIGIN` | your Vercel URL (set after step 3) |

   Do **not** set `PORT`; Railway injects it.
3. *Settings → Networking → Generate Domain*. Set the health check path to `/api/health`.

### Option B: Render

1. **New → Web Service** → connect the repo. **Root Directory** `backend`, **Build Command** `npm install`, **Start Command** `npm start`, **Health Check Path** `/api/health`.
2. Add the same variables as above, but point `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` at the database's **public** host and port (Render cannot reach Railway's private network). Set `DB_SSL=true` if your provider requires TLS.
3. Free instances sleep when idle, so the first request after a pause is slow.

## 3. Next.js on Vercel

1. **Add New → Project** → import the repo. **Root Directory** = `frontend`. Framework preset: Next.js (auto).
2. *Environment Variables* (Production and Preview):

   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://<your-backend-domain>` (https, no trailing slash) |

3. Deploy. Or via CLI:

   ```bash
   npm i -g vercel
   cd frontend
   vercel                                   # link and create the project
   vercel env add NEXT_PUBLIC_API_URL production
   vercel --prod
   ```

`NEXT_PUBLIC_*` values are inlined at build time, so **redeploy after changing them**.

## 4. Close the CORS loop

Set the backend variable to the exact frontend origin (scheme + host, no path, no trailing slash), then redeploy the backend:

```text
ALLOWED_ORIGIN=https://stackatlas.vercel.app
# also allow Vercel preview deployments (optional):
ALLOWED_ORIGIN=https://stackatlas.vercel.app,https://*.vercel.app
```

## 5. Smoke test

```bash
API=https://<your-backend-domain>
curl "$API/api/health"
curl "$API/api/tasks"
curl -i -H "Origin: https://stackatlas.vercel.app" "$API/api/tasks" | grep -i access-control-allow-origin
curl -X POST "$API/api/recommend" -H "Content-Type: application/json" \
  -d '{"goal":"Make a slide deck and voiceover for a product demo","free_only":true}'
```

The CORS check should echo your Vercel origin. Then open the Vercel URL and run the Stack Finder once.

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Browser: "blocked by CORS policy" | `ALLOWED_ORIGIN` mismatch: wrong scheme (`http` vs `https`), trailing slash, or not redeployed after the change. |
| Browser: mixed content blocked | `NEXT_PUBLIC_API_URL` uses `http://`. Use the `https://` domain and redeploy the frontend. |
| Frontend still calls localhost | `NEXT_PUBLIC_API_URL` missing in that Vercel environment, or the project was not redeployed. |
| `ETIMEDOUT` / `ECONNREFUSED` to DB | Using a private host from outside Railway. Use the public proxy host and port. |
| `ER_ACCESS_DENIED_ERROR` | Wrong `DB_USER` or `DB_PASSWORD`. |
| `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` | MySQL 8 auth over plain TCP to a non-local host. Use `DB_SSL=true` (preferred) or set `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true` on a trusted private network. |
| `ER_BAD_DB_ERROR` | `DB_NAME` does not match the database you loaded the schema into. |
| `self-signed certificate` / SSL errors | Set `DB_SSL_CA` to the provider CA. Use `DB_SSL_REJECT_UNAUTHORIZED=false` only as a temporary workaround. |
| `/api/recommend` returns 503 or 502 | `GEMINI_API_KEY` missing, or the `GEMINI_MODEL` name is invalid or retired. |
| Admin routes return 503 / 401 | `ADMIN_API_KEY` not set / wrong `x-admin-key` header. |
| Vercel build fails | Run `npm run build` and `npm run lint` locally in `frontend/` and fix the reported errors. |
