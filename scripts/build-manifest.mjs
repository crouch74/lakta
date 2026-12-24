// Checks every movies/<cinema>/<category>.json file and writes movies/manifest.json.
// Run by the deploy pipeline. To run it yourself: node scripts/build-manifest.mjs
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const ROOT = "movies";
const ID = { youtube: /^[\w-]{11}$/, dailymotion: /^[a-z0-9]{5,9}$/i };
const errors = [], files = [], seen = new Map();
const text = v => typeof v === "string" && v.trim() !== "";

const paths = readdirSync(ROOT, { recursive: true })
  .map(p => p.replaceAll("\\", "/"))
  .filter(p => p.endsWith(".json") && p !== "manifest.json")
  .sort();

for (const path of paths) {
  const raw = readFileSync(`${ROOT}/${path}`, "utf8");
  let data;
  try { data = JSON.parse(raw); } catch (e) { errors.push(`${path}: not valid JSON (${e.message})`); continue; }
  if (!text(data?.cinema)) errors.push(`${path}: "cinema" is missing`);
  if (!text(data?.category)) errors.push(`${path}: "category" is missing`);
  if (!Array.isArray(data?.films) || !data.films.length) { errors.push(`${path}: "films" is missing or empty`); continue; }

  data.films.forEach((f, i) => {
    const at = `${path}, film ${i + 1} (${f?.english || f?.title || "no title"})`;
    if (!Object.hasOwn(ID, f?.source ?? "")) errors.push(`${at}: "source" must be youtube or dailymotion`);
    else if (!ID[f.source].test(f.id)) errors.push(`${at}: "${f.id}" is not a ${f.source} video id`);
    if (!text(f?.title)) errors.push(`${at}: "title" is missing`);
    if (!Number.isInteger(f?.year)) errors.push(`${at}: "year" must be a number`);
    if (!Array.isArray(f?.genres) || !f.genres.length || !f.genres.every(text)) errors.push(`${at}: "genres" must be a list with at least one genre`);
    if (f?.stars !== undefined && !Array.isArray(f.stars)) errors.push(`${at}: "stars" must be a list`);
    const key = `${f?.source}:${f?.id}`;
    if (seen.has(key)) errors.push(`${at}: same video as ${seen.get(key)}`); else seen.set(key, at);
  });
  files.push({
    path, cinema: data.cinema, category: data.category, films: data.films.length,
    from: Math.min(...data.films.map(f => f?.year)),
    version: createHash("sha256").update(raw).digest("hex").slice(0, 10), // changes with the file, so browsers fetch the new one
  });
}
if (!paths.length) errors.push("No film files found in movies/");
if (errors.length) { console.error(`${errors.length} problem(s):\n- ${errors.join("\n- ")}`); process.exit(1); }

files.sort((a, b) => a.cinema.localeCompare(b.cinema) || a.from - b.from);
const total = files.reduce((n, f) => n + f.films, 0);
writeFileSync(`${ROOT}/manifest.json`, JSON.stringify({ total, files: files.map(({ from, ...f }) => f) }, null, 2) + "\n");
for (const f of files) console.log(`${String(f.films).padStart(4)}  ${f.path}`);
console.log(`${String(total).padStart(4)}  films in ${files.length} files`);
