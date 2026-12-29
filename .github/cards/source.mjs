// Source of cards.mjs, which bundles this file with github-readme-stats-fast.
// Usage: node cards.mjs <output folder>. Needs PAT_1 (a GitHub token).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import gist from "github-readme-stats-fast/api/gist.js";
import stats from "github-readme-stats-fast/api/index.js";
import pin from "github-readme-stats-fast/api/pin.js";
import streak from "github-readme-stats-fast/api/streak.js";
import topLangs from "github-readme-stats-fast/api/top-langs.js";

const handlers = { stats, streak, pin, gist, "top-langs": topLangs };
const out = process.argv[2] ?? "out";
const cards = JSON.parse(
  await readFile(new URL("./cards.json", import.meta.url), "utf8"),
);

await mkdir(out, { recursive: true });
for (const { file, card, options } of cards) {
  let svg = "";
  const query = Object.fromEntries(
    Object.entries(options).map(([key, value]) => [key, String(value)]),
  );
  await handlers[card](
    { query, headers: {} },
    { setHeader() {}, send: (body) => (svg = body) },
  );
  // The library returns errors as a card. Stop here so the old cards stay up.
  if (!svg.includes("<svg") || svg.includes("Something went wrong!")) {
    const reason = [...svg.matchAll(/<tspan[^>]*>([^<]*)/g)].map((m) => m[1]);
    throw new Error(`${file}: ${reason.join(" / ") || "no card returned"}`);
  }
  await writeFile(`${out}/${file}`, svg);
  console.log(`Wrote ${file}`);
}
