#!/usr/bin/env node
/* Court & Spring build.

   The app is the Court & Barbell page with new program data and a list of exact code changes:

     node tools/build.mjs --baseline ../court-and-barbell

   reads the baseline's index.html, sw.js and library.json, and writes index.html, sw.js, manifest.webmanifest,
   icon.svg, library.json and .nojekyll into the repository root (or --out <folder>). The PNG icons and
   favicon.ico come from tools/make-icons.mjs, which needs a browser and is run only when the icon changes.

   - tools/spec.mjs     the 40-week plan: weeks, sessions, prescriptions, exercise library, targets
   - tools/content.mjs  the explanations, references, tennis pathway, roadmap and meal-plan wording
   - tools/patch.mjs    the code changes, each an exact replacement with the number of matches it must have
   - tools/theme.mjs    the colours
   - tools/check-data.mjs  checks that the data hangs together (run by this build)

   tools/smoke-test.mjs then opens the built app in a browser and checks it.

   A change in the baseline that moves a patched line stops the build with the patch that no longer fits. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { readBaseline } from "./base.mjs";
import { buildSpec } from "./spec.mjs";
import { NEW_REFS, buildRationale, buildTennisInfo, buildRoadmap, patchMeals } from "./content.mjs";
import { PATCHES, RE_PATCHES } from "./patch.mjs";
import { retheme, turn } from "./theme.mjs";
import { iconSvg, ICON_FILES } from "./icon.mjs";
import { validate } from "./check-data.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (name, dflt) => { const i = process.argv.indexOf("--" + name); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt; };
const BASE_DIR = path.resolve(arg("baseline", path.join(HERE, "..", "..", "court-and-barbell")));
const OUT = path.resolve(arg("out", path.join(HERE, "..")));
const sha = (buf, enc) => crypto.createHash("sha256").update(buf).digest(enc);
const fail = (msg) => { console.error("build: " + msg); process.exit(1); };

const DESCRIPTION = "Dylan's tennis and plyometric year, 40 weeks in three cycles: today's sessions with their jumps and loads, the week, meals and progress.";
const INLINE_RE = /<script>([\s\S]*?)<\/script>/;
const CSP_RE = /'sha256-[A-Za-z0-9+/=]+'/;

/* ------------------------------------------------------------------ the baseline */
const base = readBaseline(BASE_DIR);
const baseHtml = base.lines.join("\n");
{
  /* The page allows its one inline script by hash; reproducing the baseline's hash proves this build hashes the
     same bytes the browser will. */
  const m = INLINE_RE.exec(baseHtml); const c = CSP_RE.exec(baseHtml);
  if (!m || !c) fail("the baseline page has no inline script or no script hash");
  if ("'sha256-" + sha(m[1], "base64") + "'" !== c[0]) fail("the baseline's own script hash does not match its inline script");
}

/* ------------------------------------------------------------------ data */
const SPEC = buildSpec(base.data.SPEC);
const RATIONALE = buildRationale(base.data.RATIONALE);
const TENNIS_INFO = buildTennisInfo(base.data.TENNIS_INFO);
const ROADMAP = buildRoadmap(base.data.ROADMAP);
const MEALS = patchMeals(base.data.MEALS);

/* References: the baseline's and the new ones, less those nothing in this app cites any more. */
const allRefs = base.data.REFS.concat(NEW_REFS);
{
  const keys = allRefs.map((r) => r.key);
  if (new Set(keys).size !== keys.length) fail("duplicate reference keys");
}
const narrative = (cite) => { const m = /^(.*),\s*((?:19|20)\d\d[a-z]?|n\.d\.(?:-[a-z])?)$/.exec(cite); return m ? m[1] + " (" + m[2] + ")" : null; };
const citedIn = (d) => {
  const keyed = JSON.stringify([d.RATIONALE, d.TENNIS_INFO, d.ROADMAP, d.MEALS]);
  const prose = JSON.stringify([d.SPEC, d.MEALS, d.RATIONALE, d.TENNIS_INFO, d.ROADMAP]);
  return (r) => keyed.includes(JSON.stringify(r.key)) || prose.includes(r.cite) || (!!narrative(r.cite) && prose.includes(narrative(r.cite)));
};
const citedBefore = citedIn(base.data);
const citedNow = citedIn({ SPEC: SPEC, MEALS: MEALS, RATIONALE: RATIONALE, TENNIS_INFO: TENNIS_INFO, ROADMAP: ROADMAP });
/* The baseline also lists background reading that nothing cites (facility pages, nutrition guidance): those stay.
   A reference goes only when the baseline cited it and this app no longer does. */
const REFS = allRefs.filter((r) => citedNow(r) || (base.data.REFS.includes(r) && !citedBefore(r)));
const dropped = allRefs.filter((r) => !REFS.includes(r)).map((r) => r.key);
NEW_REFS.forEach((r) => { if (!citedNow(r)) fail("new reference " + r.key + " is not cited anywhere"); });

{
  const problems = validate({ SPEC: SPEC, RATIONALE: RATIONALE, TENNIS_INFO: TENNIS_INFO, ROADMAP: ROADMAP, REFS: REFS });
  if (problems.length) fail("the plan data has " + problems.length + " problem(s):\n  " + problems.join("\n  "));
}

/* A JSON text that is safe inside a <script>: no "</" for the HTML parser to act on. */
const json = (v) => JSON.stringify(v).replace(/<\//g, "<\\/");
const asString = (v) => "JSON.parse('" + json(v).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "')";
const dataLines = [
  "const SPEC = " + asString(SPEC) + ";",
  "const MEALS = " + asString(MEALS) + ";",
  "const REFS = " + asString(REFS) + ";",
  "const RATIONALE = " + json(RATIONALE) + ";",
  "const TENNIS_INFO = " + json(TENNIS_INFO) + ";",
  "const ROADMAP = " + json(ROADMAP) + ";",
  base.lines[base.last]
];

/* ------------------------------------------------------------------ code */
const MARK = "\u0000COURT-AND-SPRING-DATA\u0000";
let code = base.lines.slice(0, base.first).join("\n") + "\n" + MARK + "\n" + base.lines.slice(base.last + 1).join("\n");
const count = (hay, needle) => { let n = 0; let at = hay.indexOf(needle); while (at >= 0) { n++; at = hay.indexOf(needle, at + needle.length); } return n; };
const misses = [];
PATCHES.forEach(([from, to, want], i) => {
  const n = count(code, from);
  if (want === "+" ? n < 1 : n !== want) { misses.push("patch " + (i + 1) + ": expected " + want + " match(es), found " + n + ":\n    " + from.split("\n")[0].slice(0, 150)); return; }
  code = code.split(from).join(to);
});
RE_PATCHES.forEach(([re, to, want], i) => {
  const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  const n = (code.match(g) || []).length;
  if (n !== want) { misses.push("regex patch " + (i + 1) + ": expected " + want + " match(es), found " + n + ": " + String(re).slice(0, 120)); return; }
  code = code.replace(g, () => to);
});
if (misses.length) fail(misses.length + " code change(s) no longer fit the baseline:\n  " + misses.join("\n  "));

/* Colours: the theme variables at the top of the stylesheet, and the browser's toolbar colours with them. */
const themed = retheme(code);
code = themed.css;
const LIGHT = { bg: turn("#ecf1ef"), board: turn("#0f1f1c") };
const DARK = { board: turn("#07100f") };
[["#0f1f1c", "(prefers-color-scheme: light)", LIGHT.board], ["#07100f", "(prefers-color-scheme: dark)", DARK.board]].forEach(([old, media, to]) => {
  const tag = '<meta name="theme-color" content="' + old + '" media="' + media + '">';
  if (count(code, tag) !== 1) fail("theme-color tag not found: " + media);
  code = code.replace(tag, tag.replace(old, to));
});

let html = code.replace(MARK, () => dataLines.join("\n"));
{
  const m = INLINE_RE.exec(html);
  if (!m) fail("no inline script after patching");
  html = html.replace(CSP_RE, () => "'sha256-" + sha(m[1], "base64") + "'");
}
/* Nothing of the baseline's name may be left: both apps can live on one web address and must not share storage. */
["court-barbell", "court-and-barbell", "Court & Barbell", "Court &amp; Barbell", "Court Barbell", "cb-shell", "cb-lib", "cb-runtime"].forEach((s) => {
  if (html.includes(s)) fail('the page still contains "' + s + '"');
});

/* ------------------------------------------------------------------ files */
const manifest = JSON.parse(fs.readFileSync(path.join(BASE_DIR, "manifest.webmanifest"), "utf8"));
manifest.name = "Court & Spring";
manifest.short_name = "Court Spring";
manifest.description = DESCRIPTION;
manifest.background_color = LIGHT.bg;
manifest.theme_color = LIGHT.board;

const ICONS = ICON_FILES;
const write = (name, text) => fs.writeFileSync(path.join(OUT, name), text);
fs.mkdirSync(OUT, { recursive: true });
write("index.html", html);
write("manifest.webmanifest", JSON.stringify(manifest, null, 2) + "\n");
write("icon.svg", iconSvg());
write(".nojekyll", "");
fs.copyFileSync(path.join(BASE_DIR, "library.json"), path.join(OUT, "library.json"));
const libHash = sha(fs.readFileSync(path.join(OUT, "library.json")), "hex").slice(0, 12);
if (!html.includes('"library.json?v=' + libHash + '"')) fail("the page asks for another version of library.json than " + libHash);

/* The service worker: the baseline's, with this app's cache names and a version made from this build's files. */
let sw = fs.readFileSync(path.join(BASE_DIR, "sw.js"), "utf8");
const swEdit = (from, to) => { if (count(sw, from) < 1) fail("sw.js: not found: " + from); sw = sw.split(from).join(to); };
swEdit("Court & Barbell", "Court & Spring");
swEdit("(build.py --standalone fills in VERSION and\n   SHELL_FILES)", "(tools/build.mjs fills in VERSION)");
swEdit("Caches are named cb-* so", "Caches are named cs-* so");
swEdit('"cb-shell-"', '"cs-shell-"');
swEdit('"cb-runtime-v1"', '"cs-runtime-v1"');
swEdit('"cb-lib-' + libHash + '"', '"cs-lib-' + libHash + '"');
swEdit('n.startsWith("cb-")', 'n.startsWith("cs-")');
if (/\bcb-/.test(sw)) fail("sw.js still names a cb- cache");
const missingIcons = ICONS.filter((f) => !fs.existsSync(path.join(OUT, f)));
const h = crypto.createHash("sha256");
["index.html", "manifest.webmanifest", "icon.svg"].concat(ICONS.filter((f) => !missingIcons.includes(f))).forEach((f) => h.update(fs.readFileSync(path.join(OUT, f))));
const version = h.digest("hex").slice(0, 12);
if (!/const VERSION = "[0-9a-f]{12}";/.test(sw)) fail("sw.js has no VERSION line");
sw = sw.replace(/const VERSION = "[0-9a-f]{12}";/, 'const VERSION = "' + version + '";');
write("sw.js", sw);

console.log("Court & Spring built in " + OUT);
console.log("  " + SPEC.weeks.length + " weeks, " + SPEC.library.length + " library entries, " + REFS.length + " references (" + dropped.length + " of the baseline's dropped: no longer cited), " + RATIONALE.length + " explanations");
console.log("  " + PATCHES.length + " code changes, " + RE_PATCHES.length + " pattern change(s), " + themed.changed + " colours turned");
console.log("  index.html " + Math.round(Buffer.byteLength(html) / 1024) + " kB, version " + version + ", recipe library " + libHash);
if (dropped.length && process.argv.includes("--verbose")) console.log("  references dropped: " + dropped.join(", "));
if (missingIcons.length) console.log("  Missing icons (run tools/make-icons.mjs, then build again): " + missingIcons.join(", "));
