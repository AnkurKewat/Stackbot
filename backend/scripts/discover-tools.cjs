const fs = require("fs");
const path = require("path");

const TOOLS_PATH = path.join(__dirname, "..", "data", "tools.json");

// Replace or extend this function with your real source (RSS feed, API, Product Hunt, GitHub, etc.)
async function fetchCandidates() {
  return [
    // Example candidate format matching your tools.json structure:
    // {
    //   name: "Example AI Tool",
    //   slug: "example-ai-tool",
    //   url: "https://example.com"
    // }
  ];
}

async function main() {
  const raw = fs.readFileSync(TOOLS_PATH, "utf8").replace(/^\uFEFF/, "");
  const tools = JSON.parse(raw);

  const existingKeys = new Set(
    tools.flatMap((t) => [
      (t.name || "").toLowerCase().trim(),
      (t.slug || "").toLowerCase().trim(),
      (t.url || "").toLowerCase().trim(),
    ]).filter(Boolean)
  );

  const template = tools[tools.length - 1] || {};
  const candidates = await fetchCandidates();
  const added = [];

  for (const item of candidates) {
    const keyName = (item.name || "").toLowerCase().trim();
    const keySlug = (item.slug || "").toLowerCase().trim();
    const keyUrl = (item.url || "").toLowerCase().trim();

    if (!keyName || existingKeys.has(keyName) || (keySlug && existingKeys.has(keySlug)) || (keyUrl && existingKeys.has(keyUrl))) {
      continue;
    }

    // Clone the structure of an existing entry so required fields stay valid
    const newEntry = { ...structuredClone(template), ...item };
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
