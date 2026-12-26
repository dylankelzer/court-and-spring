#!/usr/bin/env node
/* Opens the built app in a headless browser (Playwright's Chromium) and checks what this app adds to the
   baseline: the plan's numbers in every week, the block-by-block jumps, the test day, the power-test log, the
   squat-only loads, and that nothing of Court & Barbell's storage or caches is shared.

     node tools/smoke-test.mjs [--out <folder with index.html>] [--verbose]

   Exit code 0 when every check passes. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const at = process.argv.indexOf("--out");
const ROOT = path.resolve(at > 0 && process.argv[at + 1] ? process.argv[at + 1] : path.join(HERE, ".."));
const VERBOSE = process.argv.includes("--verbose");
const { chromium } = createRequire(import.meta.url)("playwright");

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end("not found"); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL0 = "http://127.0.0.1:" + server.address().port + "/";

let failed = 0; let passed = 0;
const ok = (cond, what, detail) => { if (cond) { passed++; if (VERBOSE) console.log("  ok   " + what); } else { failed++; console.log("  FAIL " + what + (detail ? "\n       " + detail : "")); } };

const browser = await chromium.launch();
/* A page at a given date. Fonts and SortableJS come from other hosts; the app runs without them, so the test
   does not wait on the network. */
async function open(date, opts) {
  const o = Object.assign({ phone: true, sw: false }, opts);
  const ctx = o.context || await browser.newContext({ viewport: o.phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: 1, serviceWorkers: o.sw ? "allow" : "block" });
  if (!o.context) await ctx.route((u) => !u.href.startsWith(URL0), (r) => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED|ERR_INTERNET_DISCONNECTED/.test(m.text())) errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e.message)));
  if (date) await page.clock.setFixedTime(new Date(date + "T17:00:00"));
  await page.goto(URL0 + "index.html");
  await page.waitForFunction(() => !!window.__CB && document.querySelector("#save-status") && document.querySelector("#save-status").getAttribute("data-state") !== "connecting", null, { timeout: 15000 });
  return { ctx: ctx, page: page, errors: errors };
}
const tab = async (page, t) => { await page.evaluate((x) => window.__CB.setTab(x), t); await page.waitForTimeout(250); };
const exIds = (page) => page.evaluate(() => Array.from(document.querySelectorAll("#panel-today [data-ex]")).map((e) => e.getAttribute("data-ex")));

/* ------------------------------------------------------------------ 1. every screen, across the year */
console.log("Screens across the year");
const DATES = [["2026-12-26", "before the plan starts"], ["2026-12-31", "week 1, Thursday"], ["2027-02-01", "week 6, Monday"], ["2027-03-18", "week 12, test day"], ["2027-03-24", "week 13, transition"], ["2027-05-10", "week 20, league season"], ["2027-09-23", "week 39, test day"], ["2027-10-10", "after the plan ends"]];
for (const [date, label] of process.argv.includes("--fast") ? [] : DATES) {
  for (const phone of [true, false]) {
    const { ctx, page, errors } = await open(date, { phone: phone });
    for (const t of ["today", "week", "meals", "tennis", "progress", "evidence", "more"]) await tab(page, t);
    ok(errors.length === 0, label + " (" + (phone ? "phone" : "desktop") + "): every tab opens without an error", errors.slice(0, 3).join(" | "));
    await ctx.close();
  }
}

/* ------------------------------------------------------------------ 2. the plan's numbers, week by week */
console.log("Plan numbers");
{
  const { ctx, page, errors } = await open("2027-02-01");
  const weeks = await page.evaluate(() => {
    const CB = window.__CB; const S = CB.SPEC;
    return S.weeks.map((w) => {
      const c = CB.countWeek(w.n);
      const low = []; const high = [];
      S.muscles.forEach((m) => { const v = c.muscles[m.id] || 0; if (!m.optional && v < m.min) low.push(m.id + " " + v); if (v > m.max) high.push(m.id + " " + v); });
      const checks = CB.evalChecks(w.n, c).filter((x) => x.level !== "info").map((x) => x.id + (x.where ? "@" + x.where : ""));
      return { n: w.n, block: w.block, inSeason: !!w.inSeason, relaxed: !!w.relaxedTargets, contacts: c.contacts, tennis: c.minutes.tennis, gym: c.minutes.lift_sessions, hiit: c.minutes.hiit_sessions, rest: c.restDays, power: c.power, low: low, high: high, checks: checks };
    });
  });
  ok(weeks.length === 40, "the plan has 40 weeks", String(weeks.length));
  ok(weeks.every((w) => w.tennis === 300), "every week plans 300 minutes of tennis", weeks.filter((w) => w.tennis !== 300).map((w) => "W" + w.n + ":" + w.tennis).join(" "));
  ok(weeks.every((w) => w.hiit === 0), "no week schedules intervals");
  ok(weeks.every((w) => w.rest >= 1), "every week keeps a rest day");
  const full = weeks.filter((w) => /^B[123]$/.test(w.block) && !w.inSeason && !w.relaxed && w.n !== 1 && w.n !== 14 && w.n !== 27);
  ok(full.every((w) => w.gym === 3), "full training weeks have three gym sessions", full.filter((w) => w.gym !== 3).map((w) => "W" + w.n + ":" + w.gym).join(" "));
  ok(full.every((w) => w.contacts >= 80 && w.contacts <= 140), "full training weeks plan 80 to 140 jump contacts", full.map((w) => "W" + w.n + ":" + w.contacts).join(" "));
  ok(full.every((w) => w.low.length === 0 && w.high.length === 0), "full training weeks meet every muscle target", full.filter((w) => w.low.length || w.high.length).map((w) => "W" + w.n + " low[" + w.low + "] high[" + w.high + "]").join("; "));
  ok(weeks.every((w) => w.contacts <= 140), "no week plans more than 140 jump contacts");
  const taper = weeks.filter((w) => w.block === "T");
  ok(taper.length === 3 && taper.every((w) => w.contacts <= 40), "the three taper weeks cut jump contacts to 40 or fewer", taper.map((w) => "W" + w.n + ":" + w.contacts).join(" "));
  const warned = weeks.filter((w) => w.checks.length);
  ok(warned.length === 0, "the plan's own schedule checks raise no warning in any week", warned.map((w) => "W" + w.n + ": " + w.checks.join(",")).join("; "));
  if (VERBOSE) weeks.forEach((w) => console.log("       W" + String(w.n).padStart(2) + " " + w.block.padEnd(2) + (w.inSeason ? " S" : "  ") + " contacts " + String(w.contacts).padStart(3) + "  gym " + w.gym + "  power " + JSON.stringify(w.power) + (w.low.length ? "  low: " + w.low.join(", ") : "")));
  ok(errors.length === 0, "no errors while counting", errors.join(" | "));
  await ctx.close();
}

/* ------------------------------------------------------------------ 3. the jumps change with the block */
console.log("Jumps by block");
for (const [date, label, want, not] of [
  ["2027-01-04", "block 1 Monday (week 2)", ["pogo", "snap_down", "box_jump", "squat", "leg_press_sl"], ["squat_jump", "drop_jump", "bench", "deadlift"]],
  ["2027-02-01", "block 2 Monday (week 6)", ["pogo", "squat_jump", "cmj", "squat"], ["snap_down", "box_jump", "drop_jump"]],
  ["2027-03-04", "block 3 Thursday (week 10)", ["line_hop", "split_step_go", "sl_hop", "speed_squat", "hip_thrust_machine"], ["lateral_bound", "skater_bound", "broad_jump"]],
  ["2027-03-01", "block 3 Monday (week 10)", ["pogo", "squat_jump", "drop_jump", "squat"], ["box_jump", "cmj"]],
  ["2027-02-25", "deload Thursday (week 9)", ["line_hop", "lateral_bound", "broad_jump", "speed_squat"], ["split_step_go", "sl_hop"]],
  ["2027-02-02", "Tuesday (week 6)", ["mb_ohthrow", "machine_chest_press", "pulldown", "machine_shoulder_press"], ["squat", "pogo"]]
]) {
  const { ctx, page } = await open(date);
  await tab(page, "today");
  const ids = await exIds(page);
  ok(want.every((x) => ids.includes(x)) && not.every((x) => !ids.includes(x)), label + " shows the right exercises", ids.join(" "));
  await ctx.close();
}

/* ------------------------------------------------------------------ 4. test day, power tests, squat single */
console.log("Test day");
{
  const { ctx, page, errors } = await open("2027-03-18");
  await tab(page, "today");
  const ids = await exIds(page);
  const checks = await page.evaluate(() => Array.from(document.querySelectorAll("#panel-today .t-check b")).map((b) => b.textContent.trim()));
  ok(ids.includes("squat") && ["Test: countermovement jump", "Test: standing broad jump", "Test: med-ball rotational throw", "Test: 5-10-5 shuttle"].every((x) => checks.some((c) => c.startsWith(x))), "the test day lists the four power tests and the squat", ids.join(" ") + " | " + checks.join(" / "));
  const btn = page.locator("#panel-today .pt-links button");
  ok(await btn.count() === 1, "the test day has a Log power tests button");
  await btn.first().click();
  await page.waitForTimeout(400);
  ok(await page.evaluate(() => window.__CB.ui.tab === "progress" && !!document.querySelector("#power-log")), "the button opens the power tests log in Progress");
  ok(await page.locator("#pt-week").inputValue() === "12", "the log's week is the test week", await page.locator("#pt-week").inputValue());
  const fill = async (vals) => { for (const [id, v] of Object.entries(vals)) await page.fill("#pt-" + id, String(v)); await page.click("#pt-form button[type=submit]"); await page.waitForTimeout(300); };
  await fill({ p_cmj: 21.5, p_broad: 92, p_mbrot: 31, p_5105: 4.85, p_serve: 84 });
  const row = () => page.evaluate(() => Array.from(document.querySelectorAll("#pt-table tbody tr")).map((tr) => tr.getAttribute("data-metric") + "=" + Array.from(tr.querySelectorAll("td.num")).map((td) => td.textContent.trim()).join("|")));
  let rows = await row();
  ok(rows.join(" ").includes("p_cmj=21.5 in|") && rows.join(" ").includes("p_5105=4.85 s|"), "logged power tests show in the table", rows.join("  "));
  /* A later test day: the change column compares the first and the latest result. */
  await page.selectOption("#pt-week", "25");
  await fill({ p_cmj: 22.5, p_5105: 4.72 });
  rows = await row();
  ok(/p_cmj=21\.5 in\|22\.5 in\|\+1 \(\+4\.7%\) better/.test(rows.join(" ")), "a higher jump reads as better", rows.join("  "));
  ok(/p_5105=4\.85 s\|4\.72 s\|-0\.13 \(-2\.7%\) better/.test(rows.join(" ")), "a faster shuttle time reads as better", rows.join("  "));
  /* The tennis metrics log shares the store and must not show or delete power tests. */
  const tennisRows = await page.evaluate(() => document.querySelectorAll("#tennis-log table thead th.num").length);
  ok(tennisRows === 0, "power tests do not appear in the tennis metrics table", String(tennisRows));
  await page.reload();
  await page.waitForFunction(() => !!window.__CB);
  await tab(page, "progress");
  rows = await row();
  ok(rows.join(" ").includes("p_cmj=21.5 in|22.5 in"), "power tests are still there after a reload", rows.join("  "));
  await page.click('#pt-table thead button[aria-label="Delete week 25 power tests"]');
  await page.waitForTimeout(300);
  rows = await row();
  ok(rows.join(" ").includes("p_cmj=21.5 in|-") || /p_cmj=21\.5 in\|-$/.test(rows[0]), "deleting one week's power tests keeps the other week", rows.join("  "));

  /* The squat single: logging it offers the new max. */
  await tab(page, "today");
  const card = page.locator('#panel-today [data-ex="squat"]');
  const plan = await card.innerText();
  ok(/1 × 1 @ RPE 9/.test(plan.replace(/\s+/g, " ")), "the test day plans one squat single at RPE 9", plan.replace(/\s+/g, " ").slice(0, 160));
  const w = card.locator('input[id^="tw-"]').first(); const r = card.locator('input[id^="tr-"]').first();
  await w.fill("415"); await r.fill("1");
  const rpe = card.locator('input[id^="trpe-"], select[id^="trpe-"]').first();
  if (await rpe.count()) { const tag = await rpe.evaluate((e) => e.tagName); if (tag === "SELECT") await rpe.selectOption("9"); else await rpe.fill("9"); }
  await card.locator(".done-btn").first().click();
  await page.waitForTimeout(400);
  /* The app asks how hard the set was; the e1RM needs the answer. */
  const hard = card.locator('.rpe-ask button[id$="-9"]');
  if (await hard.count()) { await hard.first().click(); await page.waitForTimeout(400); }
  const offer = await card.locator("button", { hasText: "Use as new e1RM" }).count();
  ok(offer >= 1, "logging the squat single offers it as the new e1RM", (await card.innerText()).replace(/\s+/g, " ").slice(0, 400));
  ok(errors.length === 0, "no errors on the test day", errors.join(" | "));
  await ctx.close();
}

/* ------------------------------------------------------------------ 5. one barbell lift */
console.log("Squat only");
{
  const { ctx, page, errors } = await open("2027-02-01", { phone: false });
  ok(await page.locator("#e1rm-squat").count() === 1 && await page.locator("#e1rm-bench").count() === 0 && await page.locator("#e1rm-deadlift").count() === 0, "the header asks for the squat max only");
  const lib = await page.evaluate(() => window.__CB.SPEC.library.map((e) => e.id + "|" + e.name));
  ok(!lib.some((x) => /bench|deadlift|barbell row|overhead press/i.test(x.replace(/back extension bench/i, ""))), "the exercise library holds no other barbell lift", lib.filter((x) => /bench|deadlift|barbell row|overhead press/i.test(x)).join(", "));
  await page.fill("#e1rm-squat", "425"); await page.locator("#e1rm-squat").blur(); await page.waitForTimeout(300);
  await tab(page, "today");
  const plan = (await page.locator('#panel-today [data-ex="squat"]').textContent()).replace(/\s+/g, " ");
  ok(/35[0-9][–-]35[0-9] lb/.test(plan) && !/335/.test(plan), "changing the squat max changes today's squat load", plan.slice(0, 200));
  await tab(page, "progress");
  const cards = await page.evaluate(() => Array.from(document.querySelectorAll("#panel-progress .cols-3 > *")).map((e) => (e.querySelector("h3, h2") || e).textContent.trim().slice(0, 30)));
  ok(cards.length === 2 && /Squat/.test(cards[0]) && /Power tests/.test(cards[1]), "Progress shows the squat card beside the power tests", cards.join(" / "));
  const md = await page.evaluate(() => window.__CB.weekMd(6));
  ok(/jump contacts/.test(md) && !/bench|deadlift/i.test(md), "the week export names jump contacts and no other lift", md.split("\n").filter((l) => /e1RM|contacts/.test(l)).join(" / "));
  ok(errors.length === 0, "no errors", errors.join(" | "));
  await ctx.close();
}

/* ------------------------------------------------------------------ 6. coverage */
console.log("Coverage");
{
  const { ctx, page, errors } = await open("2027-02-01", { phone: false });
  await tab(page, "week");
  await page.evaluate(() => { const b = Array.from(document.querySelectorAll("#dock button")).find((x) => /Coverage/.test(x.textContent)); if (b) b.click(); });
  await page.waitForTimeout(400);
  const t = await page.evaluate(() => { const g = (id) => { const e = document.getElementById(id); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }; return { jumps: g("t-jumps"), tennis: g("t-tennis"), hiit: g("t-hiit"), lift: g("t-lift") }; });
  ok(!!t.jumps && /Jump contacts\s*118 · guide 80–140/.test(t.jumps), "the coverage panel shows the week's jump contacts against the guide", JSON.stringify(t));
  ok(!!t.lift && /Gym sessions\s*3/.test(t.lift), "the coverage panel counts three gym sessions", JSON.stringify(t));
  ok(errors.length === 0, "no errors", errors.join(" | "));
  await ctx.close();
}

/* ------------------------------------------------------------------ 7. evidence */
console.log("Evidence");
{
  const { ctx, page, errors } = await open("2027-02-01", { phone: false });
  await tab(page, "evidence");
  const ev = await page.evaluate(() => {
    const p = document.querySelector("#panel-evidence");
    const missing = p.querySelectorAll(".missing-ref").length;
    /* Citations left as plain text: "(Name ..., 2020)" outside a button. */
    const loose = [];
    const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const n = walk.currentNode; if (n.parentElement.closest("button, a, .ref, .ref-apa, .refs, [data-ref]")) continue; const m = n.nodeValue.match(/[A-Z][A-Za-zÀ-ÿ'’&. -]+(?: et al\.)?,? \(?(?:19|20)\d\d[a-z]?\)?/g); if (m) m.forEach((x) => loose.push(x)); }
    return { missing: missing, buttons: p.querySelectorAll("button.cite, .cite").length, loose: loose.slice(0, 12), topics: Array.from(p.querySelectorAll("h3")).map((h) => h.textContent.trim()).slice(0, 60) };
  });
  ok(ev.missing === 0, "no citation points at a missing reference", String(ev.missing));
  ok(ev.buttons > 60, "the explanations carry linked citations", String(ev.buttons));
  if (VERBOSE) console.log("       citation-like plain text (should hold no real citation): " + JSON.stringify(ev.loose));
  ok(["How much jumping", "Why machines for everything but the squat"].every((t) => ev.topics.some((x) => x.includes(t))), "the new explanations are listed", ev.topics.join(" | ").slice(0, 600));
  ok(errors.length === 0, "no errors", errors.join(" | "));
  await ctx.close();
}

/* ------------------------------------------------------------------ 8. nothing shared with Court & Barbell */
console.log("Separate from Court & Barbell");
{
  const { ctx, page, errors } = await open("2027-02-01", { sw: true, phone: false });
  await page.fill("#bodyweight", "214"); await page.locator("#bodyweight").blur(); await page.waitForTimeout(600);
  const keys = await page.evaluate(() => Object.keys(localStorage));
  ok(keys.length > 0 && keys.every((k) => k.startsWith("court-spring.")), "everything saved on the device is under court-spring.", keys.join(" "));
  const refused = await page.evaluate(() => { const r = window.__CB.handleImportText(JSON.stringify({ kind: "court-and-barbell-backup", exportedAt: "2026-10-01T00:00:00Z", plan: { version: 1, e1rm: { squat: 405, bench: 285, deadlift: 455 }, overrides: {} }, days: {} })); const t = document.querySelector("#dlg-title"); return { r: r, title: t ? t.textContent : "" }; });
  ok(refused.r === false && /can.t be imported/.test(refused.title), "a Court & Barbell backup is refused", JSON.stringify(refused));
  const own = await page.evaluate(() => { document.querySelector("#overlay").hidden = true; const b = window.__CB.backupObject(); return { kind: b.kind, ok: window.__CB.handleImportText(JSON.stringify(b)) }; });
  ok(own.kind === "court-and-spring-backup" && own.ok === true, "its own backup is accepted", JSON.stringify(own));
  const sw = await page.evaluate(async () => { if (!("serviceWorker" in navigator)) return null; const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 8000))]); if (!reg) return null; await new Promise((r) => setTimeout(r, 1500)); return { names: await caches.keys(), scope: reg.scope }; });
  ok(!!sw && sw.names.length > 0 && sw.names.every((n) => n.startsWith("cs-")), "the offline caches are named cs-*", JSON.stringify(sw));
  /* Offline: the cached page opens. */
  await ctx.setOffline(true);
  let offline = false;
  try { await page.reload({ timeout: 15000 }); await page.waitForFunction(() => !!window.__CB, null, { timeout: 10000 }); offline = await page.evaluate(() => document.querySelector(".brand-name").textContent === "Court & Spring"); } catch (e) { offline = false; }
  ok(offline, "the app opens with no network once it has been opened online");
  await ctx.setOffline(false);
  ok(errors.length === 0, "no errors", errors.join(" | "));
  await ctx.close();
  for (const f of ["manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "favicon.ico", "icon.svg", "sw.js", "library.json"]) ok(fs.existsSync(path.join(ROOT, f)), f + " is in the build");
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.webmanifest"), "utf8"));
  ok(man.name === "Court & Spring" && man.short_name === "Court Spring", "the manifest names the app");
}

await browser.close();
server.close();
console.log((failed ? failed + " check(s) FAILED, " : "All ") + passed + " checks passed.");
process.exit(failed ? 1 : 0);
