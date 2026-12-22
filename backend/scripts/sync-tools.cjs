const fs = require("fs");
const path = require("path");

const REMOTE_API = process.env.REMOTE_API || "https://stackbot-production-f8f183a5.up.railway.app";
const ADMIN_API_KEY = process.env.ADMIN_API_KEY;
if (!ADMIN_API_KEY) throw new Error("Missing ADMIN_API_KEY");

// Update this if your JSON file is not at backend/data/tools.json
const catalogPath = path.join(process.cwd(), "data/tools.json");
const raw = JSON.parse(fs.readFileSync(catalogPath, "utf8").replace(/^\uFEFF/, ""));
const list = Array.isArray(raw) ? raw : raw.tools || [];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const res = await fetch(`${REMOTE_API}/api/tools`);
  if (!res.ok) throw new Error(`Failed to fetch remote tools: ${res.status}`);
  const remoteTools = await res.json();
  const existing = new Set((Array.isArray(remoteTools) ? remoteTools : []).map((t) => t.slug));

  let added = 0, skipped = 0, failed = 0;

  for (const t of list) {
    if (!t || !t.slug) continue;
    if (existing.has(t.slug)) {
      skipped++;
      continue;
    }

    let done = false;
    for (let attempt = 1; attempt <= 4; attempt++) {
      const r = await fetch(`${REMOTE_API}/api/admin/tools`, {
        method: "POST",
        headers: {
          "x-admin-key": ADMIN_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(t),
      });

      if (r.ok || r.status === 409) {
        if (r.ok) {
          added++;
          console.log(`Added: ${t.name}`);
        } else {
          skipped++;
        }
        done = true;
        await sleep(600);
        break;
      }

      if (r.status === 429) {
        const waitMs = 10000 * attempt;
        console.warn(`429 on ${t.name}, waiting ${waitMs / 1000}s...`);
        await sleep(waitMs);
        continue;
      }

      const text = await r.text();
      console.warn(`Failed (${r.status}) on ${t.name}: ${text}`);
      break;
    }
    if (!done) failed++;
  }

  console.log(`Done! Added=${added}, Skipped=${skipped}, Failed=${failed}`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
