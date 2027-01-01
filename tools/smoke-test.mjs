#!/usr/bin/env node
/* Opens the built app in a headless browser (Playwright's Chromium) and checks what this app adds to the
   baseline: the plan's numbers in every week, the block-by-block jumps, the test day, the power-test log, the
   squat-only loads, the jog, the sprints and the day options with their recommended pick, and that nothing of
   Court & Barbell's storage or caches is shared.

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
  if (date) await page.clock.setFixedTime(new Date(date + "T" + (o.time || "17:00") + ":00"));
  await page.goto(URL0 + "index.html");
  await page.waitForFunction(() => !!window.__CB && document.querySelector("#save-status") && document.querySelector("#save-status").getAttribute("data-state") !== "connecting", null, { timeout: 15000 });
  return { ctx: ctx, page: page, errors: errors };
}
const tab = async (page, t) => { await page.evaluate((x) => window.__CB.setTab(x), t); await page.waitForTimeout(250); };
/* An exercise waiting its turn is folded to one line; a tap on the line opens it. */
const openCard = async (page, card) => { const sum = card.locator('.t-ex-sum[aria-expanded="false"]'); if (await sum.count()) { await sum.first().click(); await page.waitForTimeout(200); } };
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
  await openCard(page, card);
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

/* ------------------------------------------------------------------ 9. jog, sprints and the day options */
console.log("Jog, sprints and day options");
/* Logs for a run of days, as if each planned session had been marked done; skip lists dates left empty. */
const FILL = `(from, to, skip, extra) => {
  const C = window.__CB; const iso = (t) => new Date(t).toISOString().slice(0, 10);
  for (let t = Date.parse(from + "T12:00:00Z"); t <= Date.parse(to + "T12:00:00Z"); t += 86400000) {
    const dt = iso(t); if ((skip || []).includes(dt)) continue;
    const wd = new Date(t).getUTCDay();
    const doc = wd === 1 || wd === 4 ? { lift: { done: true } } : wd === 2 ? { lift: { done: true }, cardio: { done: true } } : wd === 5 ? null : { tennis: { done: true } };
    const more = (extra || {})[dt];
    if (doc || more) { C.DL.docs[dt] = Object.assign({ date: dt }, doc || {}, more || {}); C.DL.ver[dt] = (C.DL.ver[dt] || 0) + 1; }
  }
}`;
const rec = (page, date) => page.evaluate((dt) => { const R = window.__CB.recommendDay(dt); return R ? { cur: R.cur.id, best: R.best.opt.id, why: R.why, logging: R.logging, rows: R.rows.map((x) => ({ id: x.opt.id, score: x.score, blocked: x.blocked, min: x.minutes })) } : null; }, date);
{
  const { ctx, page, errors } = await open("2027-02-04");
  const plan = await page.evaluate(() => {
    const CB = window.__CB; const S = CB.SPEC;
    const num = (t) => { const m = /(\d+(?:\.\d+)?)/.exec(String(t)); return m ? Number(m[1]) : 0; };
    return S.weeks.map((w) => {
      const c = CB.countWeek(w.n); let metres = 0; let sprintDays = [];
      Object.keys(c.days).forEach((d) => c.days[d].sessions.forEach((x) => x.rs.forEach((r) => {
        if (r.notThisWeek || !r.ex.power || !r.ex.power.power_sprint) return;
        r.lines.forEach((ln) => { metres += (ln.sets || 0) * num(ln.reps); }); if (!sprintDays.includes(d)) sprintDays.push(d);
      })));
      return { n: w.n, block: w.block, relaxed: !!w.relaxedTargets, z2: c.minutes.z2, sprintSets: c.power.power_sprint, metres: metres, sprintDays: sprintDays.join(","), rest: c.restDays, gym: c.minutes.lift_sessions };
    });
  });
  const build = plan.filter((w) => /^(B[123]|D)$/.test(w.block));
  const light = plan.filter((w) => /^(T|TR)$/.test(w.block));
  ok(build.every((w) => w.z2 === 20), "every block and deload week plans one 20-minute easy jog", build.filter((w) => w.z2 !== 20).map((w) => "W" + w.n + ":" + w.z2).join(" "));
  ok(build.every((w) => w.sprintDays === "thu" && w.sprintSets >= 3 && w.sprintSets <= 10), "those weeks sprint on Thursday only, 3 to 10 sprints", build.map((w) => "W" + w.n + ":" + w.sprintDays + ":" + w.sprintSets).join(" "));
  ok(build.every((w) => w.metres >= 30 && w.metres <= 75), "Thursday's sprints total 30 to 75 m", build.map((w) => "W" + w.n + ":" + w.metres).join(" "));
  ok(light.length === 6 && light.every((w) => w.z2 === 0 && w.sprintSets === 0), "the taper and transition weeks have no jog and no sprints", light.map((w) => "W" + w.n + ":" + w.z2 + "/" + w.sprintSets).join(" "));
  ok(plan.every((w) => w.rest >= 1), "the jog does not use up the rest day", plan.filter((w) => w.rest < 1).map((w) => "W" + w.n).join(" "));

  /* The options as data. */
  const data = await page.evaluate(() => {
    const CB = window.__CB; const S = CB.SPEC; const out = { days: Object.keys(S.dayOptions).join(","), counts: [], bad: [] };
    Object.keys(S.dayOptions).forEach((d) => {
      const opts = S.dayOptions[d]; out.counts.push(opts.length);
      const stdIds = opts[0].sessions.map((s) => s.id).join("|");
      const layIds = S.layouts.default[d].filter((s) => opts[0].sessions.some((x) => x.id === s.id)).map((s) => s.id).join("|");
      if (stdIds !== layIds) out.bad.push(d + ": the first option is not the planned session");
      const keys = new Set();
      opts.forEach((o) => {
        const k = o.sessions.map((s) => s.id).sort().join("|"); if (keys.has(k)) out.bad.push(o.id + ": same sessions as another option"); keys.add(k);
        const uids = []; o.sessions.forEach((s) => s.items.forEach((it) => { uids.push(it.uid); if (!S.library.some((e) => e.id === it.exId)) out.bad.push(o.id + ": unknown exercise " + it.exId); }));
        if (new Set(uids).size !== uids.length) out.bad.push(o.id + ": repeated item id");
        if (!o.label || !o.blurb) out.bad.push(o.id + ": no label or blurb");
      });
    });
    out.prios = S.priorities.map((p) => p.id + ":" + p.weight).join(" ");
    return out;
  });
  ok(data.days === "mon,tue,wed,thu,fri,sat,sun" && data.counts.every((n) => n >= 3 && n <= 4), "each day of the week has three or four options", data.days + " " + data.counts.join(","));
  ok(data.bad.length === 0, "the options are well formed and the first is the planned session", data.bad.join("; "));
  ok(data.prios === "match:10 squat:8 jumps:7 sprint:6 rest:6 upper:5 gym:4 jog:3", "the priority order is the one the explanation gives", data.prios);

  /* Every option can be put on its day and taken off again. */
  const tried = await page.evaluate(() => {
    const CB = window.__CB; const S = CB.SPEC; const w = 6; const start = S.weeks[w - 1].start; const out = [];
    const iso = (i) => new Date(Date.parse(start + "T12:00:00Z") + i * 86400000).toISOString().slice(0, 10);
    Object.keys(S.dayOptions).forEach((d, i) => {
      const date = iso(i);
      S.dayOptions[d].slice(1).forEach((o) => {
        const on = CB.chooseDayOption(date, o.id);
        const now = CB.dayOptionNow(w, d);
        const lay = CB.state.weekLayouts[String(w)];
        const clean = CB.stable(CB.cleanLayout(lay)) === CB.stable(lay);
        const c = CB.countWeek(w);
        const warns = CB.evalChecks(w, c).filter((x) => x.level !== "info").map((x) => x.id);
        const back = CB.chooseDayOption(date, S.dayOptions[d][0].id);
        const std = CB.dayOptionNow(w, d);
        out.push({ id: o.id, on: on, now: now && now.id, clean: clean, warns: warns.join(","), back: back, std: std && std.id, restored: CB.stable(lay[d].map((s) => s.id)) === CB.stable(S.layouts.default[d].map((s) => s.id)) });
      });
    });
    CB.resetWeek(w);
    return { rows: out, own: CB.hasOwnLayout(w) };
  });
  const badTry = tried.rows.filter((r) => !(r.on && r.now === r.id && r.clean && r.back && /_std$/.test(r.std || "") && r.restored));
  ok(tried.rows.length === 16 && badTry.length === 0, "all 16 alternatives can be chosen and switched back, leaving the day as planned", JSON.stringify(badTry));
  const risky = tried.rows.filter((r) => /heavy_lower_before_match|lower_consecutive|hiit_/.test(r.warns));
  ok(risky.length === 0, "no alternative puts a heavy squat next to a match or leg days back to back in a planned week", risky.map((r) => r.id + ":" + r.warns).join(" "));
  ok(tried.own === false, "resetting the week removes the choices");

  /* Nothing logged: the plan is taken as done and every day recommends its planned session. */
  const quiet = [];
  for (const dt of ["2027-02-01", "2027-02-02", "2027-02-03", "2027-02-04", "2027-02-05", "2027-02-06", "2027-02-07"]) quiet.push(await rec(page, dt));
  ok(quiet.every((r) => r && r.best === r.cur && /_std$/.test(r.best) && r.logging === false && /takes the plan as done/.test(r.why)), "with nothing logged, every day recommends the planned session and says why", JSON.stringify(quiet.map((r) => r && r.best)));
  ok((await rec(page, "2027-03-16")) === null && (await rec(page, "2027-03-23")) === null, "the test and transition weeks offer no options");
  ok(errors.length === 0, "no errors in the option checks", errors.join(" | "));
  await ctx.close();
}
/* Recommendations from what was logged. */
for (const [label, device, date, fill, want, text, pre] of [
  ["a missed Thursday", "2027-02-05", "2027-02-05", ["2027-01-25", "2027-02-04", ["2027-02-04"]], "fri_gym_c", /a jump session and sprints/],
  ["a missed Tuesday", "2027-02-05", "2027-02-05", ["2027-01-25", "2027-02-04", ["2027-02-02"]], "fri_gym_b", /upper-body machines and throws/],
  ["a missed Monday", "2027-02-04", "2027-02-04", ["2027-01-25", "2027-02-03", ["2027-02-01"]], "thu_gym_a", /the heavy squat/],
  ["a week fully logged (Friday)", "2027-02-05", "2027-02-05", ["2027-01-25", "2027-02-04", []], "fri_std", /a rest day/],
  ["a week fully logged (Thursday)", "2027-02-04", "2027-02-04", ["2027-01-25", "2027-02-03", []], "thu_std", /a jump session, sprints and machine strength work/],
  ["no sprints for ten days", "2027-02-08", "2027-02-08", ["2027-01-25", "2027-02-07", ["2027-02-04"]], "mon_speed", /sprints/],
  ["two low check-in ratings", "2027-02-08", "2027-02-08", ["2027-01-25", "2027-02-07", [], { "2027-02-07": { checkin: { sleep: 2, soreness: 2, stress: 4, energy: 3, t: 1 } } }], "mon_express", /check-in/],
  /* Found by the simulated users (tools/simulate-use.mjs): four cases the first version got wrong. */
  ["a taper and a transition week, all logged", "2027-03-29", "2027-03-29", ["2027-03-08", "2027-03-28", []], "mon_std", /plan as written/],
  ["a first logged weekend in week 1", "2027-01-04", "2027-01-04", ["2027-01-02", "2027-01-03", []], "mon_std", /plan as written/],
  ["a missed Monday and Tuesday (match day)", "2027-02-03", "2027-02-03", ["2027-01-25", "2027-02-02", ["2027-02-01", "2027-02-02"]], "wed_std", /match play/],
  ["a missed Thursday and a low check-in", "2027-02-05", "2027-02-05", ["2027-01-25", "2027-02-04", ["2027-02-04"], { "2027-01-31": { tennis: { done: true }, checkin: { sleep: 2, soreness: 1, stress: 3, energy: 3, t: 1 } } }], "fri_std", /plan as written/]
]) {
  const { ctx, page, errors } = await open(device);
  await page.evaluate(([f, a]) => (0, eval)("(" + f + ")").apply(null, a), [FILL, fill]);
  const r = await rec(page, date);
  ok(!!r && r.best === want && text.test(r.why) && r.logging === true && errors.length === 0, "after " + label + " the recommended option is " + want, JSON.stringify(r) + errors.join(" | "));
  await ctx.close();
}
{
  /* The cautions those cases rest on, and the year as a whole for someone who does everything as planned. */
  const { ctx, page, errors } = await open("2027-02-05");
  await page.evaluate(([f, a]) => (0, eval)("(" + f + ")").apply(null, a), [FILL, ["2027-01-25", "2027-02-04", ["2027-02-04"], { "2027-01-31": { tennis: { done: true }, checkin: { sleep: 2, soreness: 1, stress: 3, energy: 3, t: 1 } } }]]);
  const low = await rec(page, "2027-02-05");
  const mk = low && low.rows.find((x) => x.id === "fri_gym_c");
  ok(!!mk && /lighter week/.test(mk.blocked), "after a low check-in a make-up session is not recommended, and says why", JSON.stringify(mk));
  await page.evaluate(([f, a]) => { const C = window.__CB; Object.keys(C.DL.docs).forEach((k) => { delete C.DL.docs[k]; C.DL.ver[k] = (C.DL.ver[k] || 0) + 1; }); (0, eval)("(" + f + ")").apply(null, a); }, [FILL, ["2027-01-25", "2027-02-02", ["2027-02-01", "2027-02-02"]]]);
  const wed = await rec(page, "2027-02-03");
  const standIns = wed ? wed.rows.filter((x) => x.id !== "wed_std") : [];
  ok(standIns.length === 2 && standIns.every((x) => /match cannot be played/.test(x.blocked)), "a stand-in for a match is never recommended while the match is due", JSON.stringify(standIns));
  await ctx.close();
}
{
  const { ctx, page, errors } = await open("2027-10-04");
  const year = await page.evaluate(([f]) => {
    const C = window.__CB; const S = C.SPEC;
    (0, eval)("(" + f + ")")(S.weeks[0].start, "2027-10-03", []);
    const out = []; let days = 0;
    for (let t = Date.parse(S.weeks[0].start + "T12:00:00Z"); t <= Date.parse("2027-10-03T12:00:00Z"); t += 86400000) {
      const dt = new Date(t).toISOString().slice(0, 10); const R = C.recommendDay(dt); if (!R) continue;
      days++; if (R.best.opt.id !== R.cur.id) out.push(dt + " " + R.best.opt.id);
    }
    return { days: days, off: out };
  }, [FILL]);
  ok(year.days >= 230 && year.off.length === 0, "with every session of the year logged as planned, every day recommends its planned session", year.days + " days; " + year.off.slice(0, 8).join(", "));
  ok(errors.length === 0, "no errors in the whole-year check", errors.join(" | "));
  await ctx.close();
}
{
  /* A make-up heavy squat on Thursday rules out leg work on Friday. */
  const { ctx, page, errors } = await open("2027-02-05");
  await page.evaluate(([f, a]) => (0, eval)("(" + f + ")").apply(null, a), [FILL, ["2027-01-25", "2027-02-04", ["2027-02-01"]]]);
  await page.evaluate(() => window.__CB.chooseDayOption("2027-02-04", "thu_gym_a"));
  const r = await rec(page, "2027-02-05");
  const c = r && r.rows.find((x) => x.id === "fri_gym_c");
  ok(!!r && r.best === "fri_std" && !!c && /leg work the day after leg work/.test(c.blocked), "leg work is not recommended the day after a make-up Gym A", JSON.stringify(r));

  /* The pick follows a steady pattern: Gym B without the jog on Tuesdays, the jog on Fridays. */
  await page.evaluate(() => { window.__CB.undo(); });
  await page.clock.setFixedTime(new Date("2027-02-23T17:00:00"));
  const habit = await page.evaluate(([f]) => {
    const C = window.__CB;
    (0, eval)("(" + f + ")")("2027-02-01", "2027-02-22", [], { "2027-02-05": { cardio: { done: true } }, "2027-02-12": { cardio: { done: true } }, "2027-02-19": { cardio: { done: true } }, "2027-02-02": { lift: { done: true }, cardio: null }, "2027-02-09": { lift: { done: true }, cardio: null }, "2027-02-16": { lift: { done: true }, cardio: null } });
    ["2027-02-02", "2027-02-09", "2027-02-16"].forEach((dt) => { delete C.DL.docs[dt].cardio; C.chooseDayOption(dt, "tue_gym"); });
    ["2027-02-05", "2027-02-12", "2027-02-19"].forEach((dt) => C.chooseDayOption(dt, "fri_jog"));
    const tue = C.recommendDay("2027-02-23");
    C.chooseDayOption("2027-02-23", "tue_gym");
    const fri = C.recommendDay("2027-02-26");
    return { tue: tue.best.opt.id, tueWhy: tue.why, fri: fri.best.opt.id, friWhy: fri.why };
  }, [FILL]);
  ok(habit.tue === "tue_gym" && /usually choose on Tuesdays/.test(habit.tueWhy), "three weeks of Gym B without the jog make it the Tuesday pick", JSON.stringify(habit));
  ok(habit.fri === "fri_jog", "and the Friday jog becomes the Friday pick", JSON.stringify(habit));
  ok(errors.length === 0, "no errors in the pattern checks", errors.join(" | "));
  await ctx.close();
}
{
  /* In the app: Today's chooser, the logged sprint, Undo, the Week menu and a backup. */
  const { ctx, page, errors } = await open("2027-02-04");
  await tab(page, "today");
  const before = await page.evaluate(() => { const b = document.querySelector("#t-opts"); return b ? { open: b.open, cur: document.querySelector("#t-opts-cur").textContent, tag: document.querySelector("#t-opts-tag").textContent, n: document.querySelectorAll("#t-opts .to-opt").length } : null; });
  ok(!!before && before.open === false && /^Gym C/.test(before.cur) && before.tag === "Recommended" && before.n === 4, "Today shows Thursday's four options, folded on the recommended one", JSON.stringify(before));
  let ids = await exIds(page);
  ok(ids.includes("sprint_split") && ids.indexOf("sprint_split") > ids.indexOf("skater_bound") && ids.indexOf("sprint_split") < ids.indexOf("speed_squat"), "Thursday's Gym C has the block's sprint after the jumps and before the speed squat", ids.join(" "));
  await page.click("#t-opts-sum");
  await page.click("#opt-thu_court");
  await page.waitForTimeout(500);
  ids = await exIds(page);
  const after = await page.evaluate(() => ({ title: document.querySelector("#panel-today .t-sess h3").textContent, pressed: document.querySelector("#opt-thu_court").getAttribute("aria-pressed"), tag: document.querySelector("#t-opts-tag").textContent, open: document.querySelector("#t-opts").open, toast: document.querySelector("#toast").textContent, own: window.__CB.hasOwnLayout(6), unit: (document.querySelector('#panel-today [data-ex="sprint_split"]') || document.body).textContent.match(/15\s*m\b|Meters|meters/) ? 1 : 0 }));
  ok(/^Court speed/.test(after.title) && after.pressed === "true" && /Another option/.test(after.tag) && after.open === true && /is now: Court speed day/.test(after.toast) && after.own === true, "choosing the court speed day replaces the session and says so", JSON.stringify(after));
  ok(ids.includes("sprint_split") && ids.includes("sprint_turn") && !ids.includes("speed_squat") && after.unit === 1, "the court speed day lists two sprint drills in metres and no squat", ids.join(" "));
  /* Log the first sprint. */
  await openCard(page, page.locator('#panel-today [data-ex="sprint_split"]'));
  const done = page.locator('#panel-today [data-ex="sprint_split"] .done-btn').first();
  await done.click();
  await page.waitForTimeout(300);
  const logged = await page.evaluate(() => { const C = window.__CB; const dt = C.todayDate(); const x = C.countWeek(6).days.thu.sessions[0]; const r = x.rs.find((y) => y.exId === "sprint_split"); return { st: C.itemLogState(dt, r, "lift"), rows: (C.rowsFor(dt, C.dayEntries(dt).byUid[r.uid]) || []).filter((y) => y.done).length }; });
  ok(logged.st === "some" && logged.rows === 1, "a sprint logs as a set", JSON.stringify(logged));
  await page.click("#toast-undo").catch(() => {});
  await page.evaluate(() => { if (window.__CB.dayOptionNow(6, "thu").id !== "thu_std") window.__CB.chooseDayOption("2027-02-04", "thu_std"); });
  await page.waitForTimeout(400);
  const kept = await page.evaluate(() => ({ now: window.__CB.dayOptionNow(6, "thu").id, earlier: document.querySelector("#panel-today").textContent.includes("Split-step sprint") }));
  ok(kept.now === "thu_std" && kept.earlier, "back on the planned session, the sprint already logged stays in the day", JSON.stringify(kept));

  /* Tuesday's jog and the coverage row. */
  await page.evaluate(() => window.__CB.setTodayDate("2027-02-02"));
  await page.waitForTimeout(400);
  const tue = await page.evaluate(() => ({ titles: Array.from(document.querySelectorAll("#panel-today .t-sess h3")).map((x) => x.textContent), jog: Array.from(document.querySelectorAll("#panel-today .t-check b")).some((b) => /^Easy jog/.test(b.textContent)) }));
  ok(tue.titles.some((t) => /^Gym B/.test(t)) && tue.titles.includes("Easy jog") && tue.jog, "Tuesday shows Gym B and then the easy jog", JSON.stringify(tue));
  ok(errors.length === 0, "no errors in Today's chooser", errors.join(" | "));
  await ctx.close();
}
{
  /* The Week view (all seven days show side by side on a desktop), a backup, the test week and Evidence. */
  const { ctx, page, errors } = await open("2027-02-04", { phone: false });
  await tab(page, "week");
  await page.evaluate(() => window.__CB.setWeek(7));
  await page.waitForTimeout(400);
  const wk = await page.evaluate(() => ({ picks: Array.from(document.querySelectorAll(".day-opt select")).map((s) => s.id + "=" + s.value).join(" "), star: Array.from(document.querySelectorAll("#dopt-mon option")).filter((o) => /recommended/.test(o.textContent)).length, z2: (document.querySelector("#t-z2") || {}).textContent, sprint: document.body.textContent.includes("Sprints (sets of one sprint)") }));
  ok(wk.picks === "dopt-mon=mon_std dopt-tue=tue_std dopt-wed=wed_std dopt-thu=thu_std dopt-fri=fri_std dopt-sat=sat_std dopt-sun=sun_std" && wk.star === 1, "the Week view has a menu of options under each day, with one marked recommended", JSON.stringify(wk));
  ok(/20 min/.test(wk.z2 || "") && /goal 20\u201360/.test(wk.z2 || "") && wk.sprint, "coverage shows the jog minutes against 20 to 60 and a sprint row", JSON.stringify(wk));
  await page.selectOption("#dopt-fri", "fri_jog");
  await page.waitForTimeout(500);
  const fri = await page.evaluate(() => { const C = window.__CB; const c = C.countWeek(7); return { now: C.dayOptionNow(7, "fri").id, z2: c.minutes.z2, rest: c.restDays, sel: document.querySelector("#dopt-fri").value, fri: Array.from(document.querySelectorAll("#d-fri .sess-title, #d-fri h4")).map((x) => x.textContent).join(" / ") }; });
  ok(fri.now === "fri_jog" && fri.z2 === 40 && fri.rest === 1 && fri.sel === "fri_jog", "picking the Friday jog in the Week view adds it and keeps Friday a rest day in the count", JSON.stringify(fri));
  const round = await page.evaluate(() => { const C = window.__CB; document.querySelector("#overlay").hidden = true; const okIn = C.handleImportText(JSON.stringify(C.backupObject())); return { okIn: okIn, now: (C.dayOptionNow(7, "fri") || {}).id }; });
  ok(round.okIn === true && round.now === "fri_jog", "a backup carries the chosen option", JSON.stringify(round));
  await page.evaluate(() => window.__CB.setTodayDate("2027-03-16"));
  await tab(page, "today");
  ok(await page.evaluate(() => !document.querySelector("#t-opts")), "the test week shows no options in Today");
  await tab(page, "evidence");
  const ev = await page.evaluate(() => { const t = document.querySelector("#panel-evidence").textContent; return ["Short sprints, and why they are short", "Day options and the recommended pick", "Conditioning: matches first, one easy jog", "Haugen, T., Seiler, S.", "Rumpf, M. C.", "Mendez-Villanueva, A.", "Tomlin, D. L."].filter((x) => !t.includes(x)); });
  ok(ev.length === 0, "Evidence explains the sprints, the jog and the options, with their sources", ev.join("; "));
  ok(errors.length === 0, "no errors in the Week view checks", errors.join(" | "));
  await ctx.close();
}
{
  /* From one day to the next on the same phone: a match marked done on Wednesday, nothing on Thursday. */
  const first = await open("2027-02-03");
  await tab(first.page, "today");
  await first.page.locator("#panel-today .t-sess.t-tennis .t-sess-done").first().click();
  await first.page.waitForTimeout(500);
  const saved = await first.page.evaluate(() => { const d = window.__CB.dayDoc("2027-02-03"); return !!(d && d.tennis && d.tennis.done); });
  await first.page.evaluate(() => window.__CB.flushSave && window.__CB.flushSave());
  await first.page.waitForTimeout(400);
  await first.page.close();
  const next = await open("2027-02-05", { context: first.ctx });
  await tab(next.page, "today");
  const r = await rec(next.page, "2027-02-05");
  const shown = await next.page.evaluate(() => { const b = document.querySelector("#t-opts"); return b ? { open: b.open, rec: (document.querySelector('#t-opts .to-opt[data-rec="1"]') || {}).id } : null; });
  ok(saved && !!r && r.logging === true && r.best === "fri_gym_c" && !!shown && shown.open === true && shown.rec === "opt-fri_gym_c", "two days later the app sees the missed Thursday and opens Friday's options on the make-up session", JSON.stringify({ saved, r, shown }));
  ok(first.errors.length === 0 && next.errors.length === 0, "no errors across the two days", first.errors.concat(next.errors).join(" | "));
  await first.ctx.close();
}

/* ------------------------------------------------------------------ findings of the simulated-use test */
{
  /* A browser that refuses site data: the page says at once that nothing is kept. */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block" });
  await ctx.route((u) => !u.href.startsWith(URL0), (r) => r.abort());
  await ctx.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new DOMException("denied", "SecurityError"); } }); });
  const b = await open("2027-02-03", { context: ctx });
  const st = await b.page.evaluate(() => ({ state: document.querySelector("#save-status").getAttribute("data-state"), text: document.querySelector("#save-status").innerText, banner: (document.querySelector("#banner-slot") || {}).innerText || "" }));
  ok(st.state === "error" && /blocking storage/.test(st.text) && /nothing you log here will be kept/.test(st.banner), "a browser that refuses site data is reported before anything is logged", JSON.stringify(st));
  ok(b.errors.length === 0, "no errors with storage refused", b.errors.join(" | "));
  await ctx.close();
}
{
  /* A clock set back between two openings: the entry made after it still replaces the older saved value. */
  const done = "#panel-today .t-sess.t-tennis .t-sess-done";
  const read = (page) => page.evaluate((sel) => ({ pressed: document.querySelector(sel).getAttribute("aria-pressed"), saved: !!((JSON.parse(localStorage.getItem("court-spring.day.v1.2027-02-03") || "null") || {}).tennis || {}).done }), done);
  const a = await open("2027-02-03");
  await tab(a.page, "today");
  await a.page.locator(done).first().click();
  await a.page.waitForTimeout(500);
  const first = await read(a.page);
  await a.page.close();
  const b = await open("2027-02-03", { context: a.ctx, time: "16:00" });
  await tab(b.page, "today");
  await b.page.locator(done).first().click();
  await b.page.waitForTimeout(700);
  const second = await read(b.page);
  await b.page.close();
  const c = await open("2027-02-03", { context: a.ctx, time: "16:05" });
  await tab(c.page, "today");
  const third = await read(c.page);
  ok(first.pressed === "true" && first.saved && second.pressed === "false" && !second.saved && third.pressed === "false" && !third.saved,
    "an entry made after the clock was set back still replaces the older saved value", JSON.stringify({ first, second, third }));
  ok(a.errors.concat(b.errors, c.errors).length === 0, "no errors with the clock set back", a.errors.concat(b.errors, c.errors).join(" | "));
  await a.ctx.close();
}
{
  /* Safari on an iPhone, not yet on the Home Screen: the reason to install first is shown, and stays in More. */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block", hasTouch: true, isMobile: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1" });
  await ctx.route((u) => !u.href.startsWith(URL0), (r) => r.abort());
  const b = await open("2027-02-03", { context: ctx });
  const banner = await b.page.evaluate(() => (document.querySelector("#banner-slot") || {}).innerText || "");
  await tab(b.page, "more");
  const where = await b.page.evaluate(() => (document.querySelector("#more-where") || {}).innerText || "");
  ok(/before you log/.test(banner) && /seven days without a visit/.test(banner) && /seven days without a visit/.test(where) && /Add the app to the Home Screen/.test(where),
    "in Safari on an iPhone the app says why to add it to the Home Screen before logging", JSON.stringify({ banner, where }));
  ok(b.errors.length === 0, "no errors in Safari's phone layout", b.errors.join(" | "));
  await ctx.close();
}
{
  /* The guided warm-up on a gym day: start, close part-way, reopen the app, resume, finish. */
  const a = await open("2027-02-01");
  await tab(a.page, "today");
  const startId = await a.page.locator("#t-body .wu-start").first().getAttribute("id");
  const dom = (startId || "").replace(/^[a-z]+b-/, "");
  const wu = (page) => page.evaluate(() => { const p = document.querySelector("#wu-panel"); return { open: !!p && p.getBoundingClientRect().height > 0, count: (document.querySelector("#wu-count") || {}).innerText || "", next: (document.querySelector("#wu-next") || {}).innerText || "" }; });
  await a.page.locator("#" + startId).click();
  await a.page.waitForTimeout(400);
  const opened = await wu(a.page);
  await a.page.locator("#wu-next").click(); await a.page.waitForTimeout(200);
  await a.page.locator("#wu-next").click(); await a.page.waitForTimeout(200);
  await a.page.locator("#wu-close").click(); await a.page.waitForTimeout(400);
  const paused = await a.page.evaluate((d) => ((document.querySelector("#twu-" + d) || {}).innerText || "").replace(/\s+/g, " "), dom);
  await a.page.close();
  const b = await open("2027-02-01", { context: a.ctx, time: "17:10" });
  await tab(b.page, "today");
  await b.page.locator("#t-body .wu-start").first().click();
  await b.page.waitForTimeout(400);
  const resumed = await wu(b.page);
  let taps = 0; let last = resumed;
  for (; taps < 40; taps++) { last = await wu(b.page); if (!last.open) break; await b.page.locator("#wu-next").click(); await b.page.waitForTimeout(120); }
  const end = await b.page.evaluate((d) => ({ checked: !!(document.querySelector("#twuc-" + d) || {}).checked, saved: !!localStorage.getItem("court-spring.day.v1.2027-02-01") }), dom);
  ok(opened.open && /^Step 1 of \d+/.test(opened.count) && /Paused at step 3 of/.test(paused) && resumed.open && /^Step 3 of/.test(resumed.count) && !last.open && taps < 40 && end.checked && end.saved,
    "the guided warm-up starts, pauses, resumes after the app is reopened, and marks the warm-up done at the end", JSON.stringify({ opened, paused: paused.slice(0, 120), resumed, taps, end }));
  ok(a.errors.concat(b.errors).length === 0, "no errors in the guided warm-up", a.errors.concat(b.errors).join(" | "));
  await a.ctx.close();
}

/* ------------------------------------------------------------------ a calmer interface */
console.log("Interface");
{
  /* Today on a phone: one exercise open at a time. */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block", hasTouch: true, isMobile: true });
  await ctx.route((u) => !u.href.startsWith(URL0), (r) => r.abort());
  const a = await open("2027-02-01", { context: ctx });
  await tab(a.page, "today");
  const cards = (page) => page.evaluate(() => {
    const sess = document.querySelector("#t-body .t-sess.t-lift");
    const shown = (el) => !!el && !el.closest("[hidden]") && el.getBoundingClientRect().height > 0;
    return {
      sessH: Math.round(sess.getBoundingClientRect().height), screen: window.innerHeight,
      list: Array.from(sess.querySelectorAll("article.t-ex")).map((c) => ({
        ex: c.dataset.ex, folded: c.classList.contains("is-folded"), waits: c.classList.contains("is-waiting"), done: c.classList.contains("is-complete"),
        focus: !!c.querySelector(".set-row.is-focus") && shown(c.querySelector(".set-row.is-focus")), rows: Array.from(c.querySelectorAll(".set-row")).filter(shown).length,
        line: ((c.querySelector(".t-ex-todo") || {}).innerText || "").replace(/\s+/g, " ").trim(), h: Math.round(c.getBoundingClientRect().height)
      }))
    };
  });
  const c0 = await cards(a.page);
  const open0 = c0.list.filter((c) => !c.folded);
  ok(c0.list.length >= 8 && open0.length === 1 && open0[0] === c0.list[0] && open0[0].focus && c0.list.slice(1).every((c) => c.folded && c.waits && c.rows === 0 && /\d/.test(c.line) && c.h <= 90),
    "only the exercise that holds the next set is open; each of the others is one line with its target", JSON.stringify(c0.list.map((c) => [c.ex, c.folded ? "folded" : "open", c.h, c.line])));
  ok(c0.sessH < 2.5 * c0.screen, "a ten-exercise gym session takes less than two and a half screens before logging starts (it took almost six)", c0.sessH + " px on a " + c0.screen + " px screen");
  /* A tap opens a waiting exercise, and another folds it again. */
  const second = a.page.locator("#t-body .t-sess.t-lift article.t-ex").nth(1);
  await second.locator(".t-ex-sum").tap(); await a.page.waitForTimeout(250);
  const c1 = await cards(a.page);
  await second.locator(".t-ex-sum").tap(); await a.page.waitForTimeout(250);
  const c2 = await cards(a.page);
  ok(!c1.list[1].folded && c1.list[1].rows > 0 && c1.list[0].focus && !c1.list[0].folded && c2.list[1].folded && c2.list[1].rows === 0,
    "a tap opens a waiting exercise without moving the next set, and a second tap folds it", JSON.stringify([c1.list[1], c2.list[1]]));
  /* Finishing the open exercise folds it and opens the next one; the same after the app is opened again. */
  const n = c0.list[0].rows;
  for (let i = 0; i < n; i++) { await a.page.locator("#t-body .set-row.is-focus .done-btn").tap(); await a.page.waitForTimeout(350); }
  const c3 = await cards(a.page);
  await a.page.waitForTimeout(1200);
  await a.page.close();
  const b = await open("2027-02-01", { context: ctx, time: "17:20" });
  await tab(b.page, "today");
  const c4 = await cards(b.page);
  const turn = (c) => c.list[0].done && c.list[0].folded && !c.list[1].folded && c.list[1].focus && c.list.slice(2).every((x) => x.folded && x.waits);
  ok(n >= 2 && turn(c3) && turn(c4), "ticking an exercise's last set folds it and opens the next one, and the day opens the same way later", JSON.stringify([c3.list.slice(0, 3), c4.list.slice(0, 3)]));
  /* The top of Today: "Today" only when another day is open; the second "saved" line only when it differs. */
  const top = (page) => page.evaluate(() => { const vis = (s) => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().height > 0; }; const s = document.querySelector("#t-body .t-sess"); return { today: vis("#tn-today"), sync: vis("#t-sync"), first: Math.round(s.getBoundingClientRect().top + window.scrollY) }; });
  await b.page.evaluate(() => window.scrollTo(0, 0));
  const t0 = await top(b.page);
  await b.page.locator("#tn-next").tap(); await b.page.waitForTimeout(400);
  const t1 = await top(b.page);
  await b.page.locator("#tn-today").tap(); await b.page.waitForTimeout(400);
  const t2 = await top(b.page);
  ok(!t0.today && !t0.sync && t1.today && !t2.today && t0.first < 520, "the top of Today is short: the first session starts within the first screen, and Today shows only on another day", JSON.stringify([t0, t1, t2]));
  ok(a.errors.concat(b.errors).length === 0, "no errors while folding and opening exercises", a.errors.concat(b.errors).join(" | "));
  await ctx.close();
}
{
  /* No screen is wider than the phone, at three widths, with the day half logged; light and dark. */
  for (const [wpx, scheme] of [[320, "light"], [390, "dark"], [430, "light"]]) {
    const ctx = await browser.newContext({ viewport: { width: wpx, height: 800 }, deviceScaleFactor: 1, serviceWorkers: "block", hasTouch: true, isMobile: true, colorScheme: scheme });
    await ctx.route((u) => !u.href.startsWith(URL0), (r) => r.abort());
    const { page, errors } = await open("2027-02-01", { context: ctx });
    const wide = [];
    for (const t of ["today", "week", "meals", "tennis", "progress", "evidence", "more"]) {
      await tab(page, t);
      if (t === "today") { await openCard(page, page.locator("#t-body article.t-ex").nth(3)); await page.locator("#t-body .set-row.is-focus .done-btn").tap(); await page.waitForTimeout(300); }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (over > 0) wide.push(t + " +" + over);
    }
    ok(wide.length === 0 && errors.length === 0, "no screen is wider than a " + wpx + " px phone (" + scheme + ")", wide.concat(errors.slice(0, 2)).join(" | "));
    if (scheme === "dark") {
      /* The session's colour cap and the options line's edge are drawn as shadows, in the dark theme too. */
      await tab(page, "today");
      const caps = await page.evaluate(() => ["#t-body .t-sess", "#t-opts"].map((q) => getComputedStyle(document.querySelector(q)).boxShadow));
      ok(caps.every((v) => /inset/.test(v)), "the dark theme keeps the coloured edge of the session cards and the options line", caps.join(" | "));
    }
    await ctx.close();
  }
}

await browser.close();
server.close();
console.log((failed ? failed + " check(s) FAILED, " : "All ") + passed + " checks passed.");
process.exit(failed ? 1 : 0);
