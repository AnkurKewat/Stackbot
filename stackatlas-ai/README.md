# StackAtlas AI

**Find the right AI tool for the job, and know what "free" actually means before you sign up.**
StackAtlas AI is a curated AI tool hub with side-by-side comparison and a Gemini-powered *task-to-stack* recommender that can only suggest tools that exist in its own database.

<!-- Live demo: https://your-app.vercel.app · API health: https://your-api.up.railway.app/api/health -->

## Why it exists: the "fake free tier" problem

Most AI tool directories list dozens of products as "free", but many are really trials, watermarked exports, or credit caps that run out in an afternoon. StackAtlas models pricing explicitly so it can't be glossed over:

- `pricing_tier` is an enum (`free`, `freemium`, `paid`, `open_source`), so a paid-only product is never shown as free.
- `free_tier_limits` records the actual caps in plain language, and `starting_price` records what paid plans cost.
- The "free-friendly only" filter removes paid-only tools in SQL, before any AI is involved.
- Pricing text shown in recommendations comes from the database, never from the model.

## Features

- **Discovery:** task tabs, pricing filters, search, and an animated tool grid.
- **Compare:** pick up to 4 tools for a side-by-side table (pricing, free-tier limits, pros and cons).
- **AI Stack Finder:** describe a goal, get an ordered stack with a role and rationale per tool.
- **Saved stacks:** save, revisit, and delete stacks.
- **Admin ingestion & sync:** paste raw notes for a schema-validated draft (`POST /api/admin/tools/draft`), or use the **Admin Sync** modal in the header to trigger Gemini web discovery and review/publish pending tools with one click.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express.js (ES modules) |
| Database | MySQL (`mysql2/promise` connection pool) |
| AI | Gemini API via `@google/genai` with structured JSON output |

```mermaid
flowchart LR
  UI["Next.js frontend<br/>(Vercel)"] -->|REST / JSON| API["Express API<br/>(Railway / Render)"]
  API -->|mysql2 pool| DB[("MySQL")]
  API -->|"structured JSON<br/>output"| Gemini["Gemini API"]
```

## Database design

```mermaid
erDiagram
  TASKS ||--o{ TOOL_TASKS : "has"
  TOOLS ||--o{ TOOL_TASKS : "mapped to"
  SAVED_STACKS }o..o{ TOOLS : "tool_ids_json (validated in API)"
```

| Table | Role |
|---|---|
| `tasks` | Job categories (presentations, coding, research, ...) with unique `slug` |
| `tools` | The catalog: `pricing_tier` ENUM, `free_tier_limits`, `starting_price`, `best_for`, `pros_json` / `cons_json` (JSON arrays), `is_featured`, `status` (`published` \| `pending_review`), `source` (`curated` \| `admin` \| `gemini_sync` \| `gemini_ungrounded`) |
| `tool_tasks` | **Many-to-many** link table. Composite primary key (`tool_id`, `task_id`) and two foreign keys with `ON DELETE CASCADE`, so a tool can serve several tasks and a task can list many tools |
| `saved_stacks` | User stacks: name, goal, and `tool_ids_json`. MySQL cannot enforce foreign keys inside JSON, so the API verifies every id exists before inserting |

Seed data: 8 tasks, 28 curated tools, 48 task mappings (plus automated discovery syncing new real-world tools into `tools`).

## How `/api/recommend` avoids hallucinations

An LLM asked "which AI tools should I use?" will happily invent products, prices, and features. StackAtlas treats Gemini as a *selector over a closed set*, not a source of facts:

1. **Closed candidate set.** The server loads candidate tools from MySQL first. With `free_only: true`, paid-only tools are removed in SQL, so the model never sees them.
2. **Compact catalog in the prompt.** Only `id`, `name`, `pricing_tier`, `best_for`, and task names are sent, and the system prompt says to choose by numeric id from this list only.
3. **Structured output.** Gemini is called with a JSON response schema (`stack_title`, `overview`, `recommendations[{ tool_id, role_in_workflow, why_it_fits }]`), so free-form prose cannot leak into the contract.
4. **Server-side validation.** Any `tool_id` not in the candidate set is dropped, duplicates are removed, lengths are clipped, and an answer with no valid tools returns an error instead of partial results.
5. **Facts come from MySQL.** `tool_name` and `pricing_note` are filled from the database record. The prompt forbids price claims, and the server also strips any sentence containing a price figure from model-written text (falling back to the tool's `best_for`), so the only pricing a user sees comes from the catalog.
6. **Untrusted input.** The user's goal is treated as data. Instructions embedded in it do not override the system prompt.

```js
const byId = new Map(candidates.map((t) => [t.id, t]));
const recommendations = parsed.recommendations
  .filter((r) => byId.has(r.tool_id) && !seen.has(r.tool_id) && seen.add(r.tool_id))
  .map((r) => ({
    tool_id: r.tool_id,
    tool_name: byId.get(r.tool_id).name,           // from MySQL
    role_in_workflow: clip(r.role_in_workflow, 120),
    why_it_fits: clip(stripPriceClaims(r.why_it_fits), 500) || `Best for: ${tool.best_for}`,
    pricing_note: buildPricingNote(byId.get(r.tool_id)), // from MySQL
  }));
```

The admin ingestion endpoint applies the same idea: Gemini may use only the supplied notes, task slugs are restricted to existing ones, and any price or limit containing a number that is not in the notes is nulled and flagged in `warnings`. Drafts are never saved without human review.

## Automated web-grounded tool discovery

`backend/services/toolSync.js` keeps the catalog fresh without manual SQL inserts:

1. **Google Search grounding + structured JSON.** Uses `@google/genai` with `tools: [{ googleSearch: {} }]` and a strict JSON schema to find 3–5 newly launched or trending AI tools across the 8 existing `tasks` slugs. (If `SYNC_ALLOW_UNGROUNDED=true` and Search grounding returns `429`, it falls back to ungrounded discovery and verifies each `website_url` is reachable via HTTP before accepting it.)
2. **Deduplication & transactional insert.** Normalizes URLs (`normalizeWebsiteUrl`) and slugs to skip duplicates against MySQL, then inserts new tools and `tool_tasks` rows inside a single transaction.
3. **Public visibility & auto-publish.** Public endpoints (`GET /api/tools`, `POST /api/recommend`, `GET /api/tasks`) only return `status = 'published'` tools. Set `AUTO_PUBLISH_SYNC=true` to publish synced tools immediately, or leave it `false` to queue them as `pending_review` for approval in the **Admin Sync** modal.
4. **24-hour schedule + manual trigger.** When `AUTO_SYNC_ENABLED=true`, `node-cron` runs `syncNewTools()` daily at `0 0 * * *`, and `POST /api/admin/sync-tools` (or the **Admin Sync** modal) triggers it on demand.

## Local setup

Prerequisites: Node.js 20+, MySQL 8+, a Gemini API key from Google AI Studio.

```bash
# 1. Database
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed_extra.sql

# 2. Backend  (http://localhost:4000)
cd backend
npm install
cp .env.example .env        # fill in DB password, GEMINI_API_KEY, ADMIN_API_KEY
npm run dev

# 3. Frontend (http://localhost:3000), in a new terminal
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

**Backend environment variables** (see `backend/.env.example`)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | API port |
| `ALLOWED_ORIGIN` | `http://localhost:3000` | Comma-separated frontend origins (wildcards like `https://*.vercel.app` allowed) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | `localhost`, `3306`, `root`, (empty), `stackatlas_ai` | MySQL connection |
| `DB_SSL` | `false` | `true` for TLS-only cloud MySQL |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | auto (`true` on localhost only) | Lets `mysql2` authenticate to local MySQL 8 over plain TCP; remote databases should use `DB_SSL=true` instead |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | none, `gemini-3.8-flash` | Gemini access |
| `ADMIN_API_KEY` | none | Enables `/api/admin/*` via the `x-admin-key` header |
| `AUTO_SYNC_ENABLED` | `false` | Set to `true` to run the daily (`0 0 * * *`) Google Search tool discovery job |
| `AUTO_PUBLISH_SYNC` | `false` | Set to `true` to insert synced tools as `published` immediately instead of `pending_review` |
| `SYNC_ALLOW_UNGROUNDED` | `false` | Optional fallback to ungrounded discovery + HTTP URL check if Google Search grounding hits `429` quota |

**Frontend:** `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).

Deploying to Railway/Render and Vercel: see [DEPLOYMENT.md](DEPLOYMENT.md).

## REST API reference

Base URL: `http://localhost:4000`. Errors return `{ "error": "message" }`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check (verifies the DB connection) |
| `GET` | `/api/tasks` | All tasks with `tool_count` |
| `GET` | `/api/tools` | Tools. Query: `task`, `pricing` (`all`, `free`, `freemium`, `paid`, `open_source`), `search`, `free_only=true` |
| `GET` | `/api/tools/compare?ids=1,2,3` | 2 to 4 tools, in the requested order |
| `GET` | `/api/tools/:slug` | One tool |
| `POST` | `/api/recommend` | `{ goal, free_only }` returns `{ stack_title, overview, recommendations[] }` |
| `GET` | `/api/stacks` | Recent saved stacks |
| `GET` | `/api/stacks/:id` | One stack with full tool objects |
| `POST` | `/api/stacks` | `{ stack_name, goal_description, tool_ids[] }` |
| `DELETE` | `/api/stacks/:id` | Returns `{ id, deleted: true }` |
| `POST` | `/api/admin/tools/draft` | Admin. `{ name, website_url, raw_notes }` returns `{ draft, warnings[] }` (nothing saved) |
| `POST` | `/api/admin/tools` | Admin. Inserts a reviewed tool and its task links in one transaction |
| `GET` | `/api/admin/tools` | Admin. Lists tools including `pending_review` (`?status=all\|published\|pending_review`) |
| `PATCH` | `/api/admin/tools/:id/status` | Admin. Updates a tool's `status` (`published` or `pending_review`) |
| `POST` | `/api/admin/sync-tools` | Admin. Triggers Google Search-grounded tool discovery (`{ auto_publish?: boolean }`) |

Admin routes require the `x-admin-key` header.

## Project structure

```text
├── database/        schema.sql, seed_extra.sql, migrate_tool_sync.sql
├── backend/         server.js, services/toolSync.js, lib/validation.js, package.json, .env.example
├── frontend/        Next.js app (src/app, components, lib, hooks, types)
├── DEPLOYMENT.md    Railway / Render / Vercel checklist
└── README.md
```

## Roadmap

- User accounts and per-user saved stacks
- Rate limiting on AI endpoints
- Admin UI for the draft, review, and publish flow
- Automated API and component tests

## License

MIT
