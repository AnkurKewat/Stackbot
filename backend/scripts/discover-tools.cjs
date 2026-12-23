const fs = require("fs");
const path = require("path");

const TOOLS_PATH = path.join(__dirname, "..", "data", "tools.json");

async function fetchCandidates() {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const query = encodeURIComponent(`topic:ai-tools created:>${since} stars:>20`);
  const endpoint = `https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=5`;

  const res = await fetch(endpoint, {
    headers: {
      "User-Agent": "Stackbot-Tool-Discovery",
      "Accept": "application/vnd.github+json"
    }
  });

  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();

  return (data.items || []).map((repo) => ({
    name: repo.name,
    slug: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    tagline: (repo.description || `Open-source AI tool (${repo.stargazers_count} GitHub stars)`).slice(0, 120),
    description: repo.description || `Open-source AI tool (${repo.stargazers_count} stars on GitHub).`,
    website_url: repo.homepage || repo.html_url,
    pricing_tier: "open_source",
    free_tier_limits: "Open-source (free to self-host or use locally)",
    starting_price: "$0",
    best_for: "Developers and AI builders exploring open-source tools",
    status: "published",
    source: "github-discovery",
    created_at: new Date().toISOString(),
    is_featured: false,
    pros: ["Open-source on GitHub", `Gained ${repo.stargazers_count}+ stars recently`],
    cons: ["Newly discovered — review documentation and setup requirements"],
    tasks: ["Coding & Software Dev"],
    task_slugs: ["coding"]
  }));
}

async function main() {
  const raw = fs.readFileSync(TOOLS_PATH, "utf8").replace(/^\uFEFF/, "");
  const tools = JSON.parse(raw);

  const existingKeys = new Set(
    tools.flatMap((t) => [
      (t.name || "").toLowerCase().trim(),
      (t.slug || "").toLowerCase().trim(),
      (t.website_url || t.url || "").toLowerCase().trim(),
    ]).filter(Boolean)
  );

  let nextId = tools.reduce((max, t) => Math.max(max, Number(t.id) || 0), 0) + 1;
  const candidates = await fetchCandidates();
  const added = [];

  for (const item of candidates) {
    const keyName = (item.name || "").toLowerCase().trim();
    const keySlug = (item.slug || "").toLowerCase().trim();
    const keyUrl = (item.website_url || "").toLowerCase().trim();

    if (!keyName || existingKeys.has(keyName) || (keySlug && existingKeys.has(keySlug)) || (keyUrl && existingKeys.has(keyUrl))) {
      continue;
    }

    const newEntry = { id: nextId++, ...item };
    tools.push(newEntry);
    added.push(newEntry.name);

    existingKeys.add(keyName);
    if (keySlug) existingKeys.add(keySlug);
    if (keyUrl) existingKeys.add(keyUrl);
  }

  if (added.length === 0) {
    console.log("No new tools found.");
    return;
  }

  fs.writeFileSync(TOOLS_PATH, JSON.stringify(tools, null, 2) + "\n", "utf8");
  console.log(`Added ${added.length} new tool(s) for review: ${added.join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
