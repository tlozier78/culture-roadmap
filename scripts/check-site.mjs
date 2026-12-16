// Culture ROADmap site check. Runs on every push (see .github/workflows/check-site.yml).
// Run it yourself with: node scripts/check-site.mjs
// It needs no installs. A failed check prints what is wrong and stops the green check mark.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const problems = [];
const notes = [];
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const exists = (f) => fs.existsSync(path.join(root, f));

const htmlFiles = fs.readdirSync(root).filter((f) => f.endsWith(".html"));
const jsFiles = fs.readdirSync(root).filter((f) => f.endsWith(".js"));

// 1. Files the site and README depend on are present.
const required = [
  "index.html", "organizations.html", "org.html", "builder.html", "certification.html", "privacy.html",
  "config.js", "shared.js", "coach-content.js", "wrangler.jsonc", ".assetsignore", "worker.js",
  "supabase/schema.sql", "supabase/schema-org.sql", "supabase/schema-cert.sql", "supabase/schema-coach.sql", "supabase/schema-alerts.sql",
];
for (const f of required) if (!exists(f)) problems.push(`Missing file: ${f}`);

// 2. Every local link and image points to a file that exists.
for (const file of htmlFiles) {
  const html = read(file);
  for (const m of html.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    let ref = m[1].trim();
    if (/^(https?:|mailto:|tel:|javascript:|data:|#|\$\{)/i.test(ref) || ref.includes("${")) continue;
    ref = ref.split("#")[0].split("?")[0];
    if (!ref) continue;
    let target = ref.startsWith("/") ? ref.slice(1) : path.join(path.dirname(file), ref);
    if (target === "" || target.endsWith("/")) target += "index.html";
    if (!exists(target)) problems.push(`${file}: broken link or image "${m[1]}"`);
  }
}

// 3. All JavaScript parses (shared files and the scripts inside each page).
for (const f of jsFiles) {
  try { execFileSync(process.execPath, ["--check", path.join(root, f)], { stdio: "pipe" }); }
  catch (e) { problems.push(`${f}: script error\n${String(e.stderr).trim()}`); }
}
for (const file of htmlFiles) {
  const html = read(file);
  let i = 0;
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
    i++;
    if (/type\s*=\s*["'](?!text\/javascript|module)/i.test(m[1])) continue;
    try { new vm.Script(m[2], { filename: `${file} (script ${i})` }); }
    catch (e) { problems.push(`${file}: script ${i} has an error: ${e.message}`); }
  }
}

// 4. No private keys in the code. The Supabase publishable key is fine; these are not.
const secretPatterns = [/sb_secret_/, /service_role/i, /sk_live_[0-9a-z]/i, /sk_test_[0-9a-z]/i, /whsec_[0-9a-z]/i, /\bre_[A-Za-z0-9_]{20,}/];
for (const f of [...htmlFiles, ...jsFiles]) {
  const text = read(f);
  for (const p of secretPatterns) if (p.test(text)) problems.push(`${f}: looks like it contains a private key (${p}). Keys belong in Cloudflare or GitHub secrets.`);
}

// 4b. The alerts script must keep its placeholder; the real password lives only in Supabase and Cloudflare.
if (exists("supabase/schema-alerts.sql") && !read("supabase/schema-alerts.sql").includes("'PASTE_ALERT_SECRET_HERE')"))
  problems.push("supabase/schema-alerts.sql: the alert password placeholder was replaced. Put the real password only in Supabase, never in GitHub.");

// 5. The Coach Report preview switch is off on the live site.
const branch = process.env.GITHUB_REF_NAME || "";
if (/coachPreview\s*:\s*true/.test(read("config.js"))) {
  if (branch === "main") problems.push("config.js: coachPreview is true on main. Anyone could open the paid Coach Report for free.");
  else notes.push("config.js: coachPreview is true. Fine on a preview branch, but set it back to false before merging to main.");
}

// 6. The Individual Profile and Organization Assessment use the same styles, statements, words and scale.
try {
  const grab = (src, name) => {
    const m = src.match(new RegExp(`const ${name}=([\\s\\S]*?);\\s*\\n\\s*const `));
    if (!m) throw new Error(`could not find ${name}`);
    return vm.runInNewContext(`(${m[1]})`);
  };
  const ind = read("index.html");
  const org = read("shared.js");
  for (const name of ["S", "H", "A", "ANCH", "W"]) {
    if (JSON.stringify(grab(ind, name)) !== JSON.stringify(grab(org, name)))
      problems.push(`Survey content differs between index.html and shared.js: ${name} (${{ S: "styles", H: "health scales", A: "forced-choice statements", ANCH: "rating scale", W: "card sort words" }[name]})`);
  }
  if (grab(ind, "B").length !== grab(org, "B").length) problems.push("Number of health statements differs between index.html and shared.js");
} catch (e) {
  problems.push(`Could not compare survey content: ${e.message}`);
}

for (const n of notes) console.log(`NOTE  ${n}`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s) found:\n`);
  for (const p of problems) console.log(`FAIL  ${p}`);
  process.exit(1);
}
console.log(`All checks passed (${htmlFiles.length} pages, ${jsFiles.length} shared scripts).`);
