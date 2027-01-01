#!/usr/bin/env node
/* A simulated user. Opens the built app in a headless browser (Playwright's Chromium) on an iPhone 11 sized
   screen in Pacific time and uses it the way a person would, day after day: the app is opened in the morning,
   at session time and in the evening; the day's option is chosen; sets are typed and ticked; matches and the jog
   are marked done; recovery and meals are ticked; the Sunday check-in is filled in; and the other tabs are
   opened once a week. Everything goes through the page (taps and typing), not through the app's functions.

     node tools/simulate-use.mjs [--weeks 14] [--seed 1] [--persona steady|busy|keen|plan] [--from 2026-12-28]
                                 [--out <folder with index.html>] [--table]

   Personas: steady follows the recommended option most days and misses a day now and then; busy misses about
   one day in five and skips exercises; keen follows every recommendation; plan does the planned session every
   day. It reports page errors, text such as "NaN" or "undefined", sideways scrolling, taps that do not
   register, entries that are gone when the app is reopened, a day the app dates wrongly, and (for keen and
   plan) any day on which someone who has done everything is recommended something other than the plan.
   --table prints each day with its recommendation and the reason. Exit code 0 when nothing was found.

   40 weeks take about a quarter of an hour. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const ROOT = path.resolve(arg("out", path.join(HERE, "..")));
const WEEKS = Number(arg("weeks", 14)); const SEED = Number(arg("seed", 1)); const FROM = arg("from", "2026-12-28");
const PERSONA = arg("persona", "steady");
const PERSONAS = {
  steady: { low: 0.15, skipDay: 0.05, follow: 0.8, alt: 0.08, skipEx: 0.05, quick: 0.5, recov: 0.7, meals: 0.8, weigh: 0.85 },
  busy:   { low: 0.35, skipDay: 0.22, follow: 0.6, alt: 0.2, skipEx: 0.15, quick: 0.8, recov: 0.3, meals: 0.4, weigh: 0.5 },
  keen:   { low: 0, skipDay: 0, follow: 1, alt: 0, skipEx: 0, quick: 0.2, recov: 1, meals: 1, weigh: 1 },
  plan:   { low: 0, skipDay: 0, follow: 0, alt: 0, skipEx: 0, quick: 0.5, recov: 1, meals: 1, weigh: 1 }
};
const P = PERSONAS[PERSONA];
if (!P) { console.error("unknown persona: " + PERSONA); process.exit(2); }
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

let seed = SEED * 7919 + 13; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const pick = (xs) => xs[Math.floor(rnd() * xs.length)];
const problems = []; const note = (date, what) => { problems.push(date + "  " + what); console.log("  !! " + date + "  " + what); };
const pad = (n) => String(n).padStart(2, "0");
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/* Pacific wall time to an instant: the browser context runs in America/Los_Angeles, so an ISO string with
   the right offset is needed. DST in 2027 runs from March 14 to November 7. */
const off = (iso) => (iso >= "2027-03-14" && iso < "2027-11-07") ? "-07:00" : "-08:00";
const at = (iso, hhmm) => new Date(iso + "T" + hhmm + ":00" + off(iso));
const DOW = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const dowOf = (iso) => DOW[new Date(iso + "T12:00:00Z").getUTCDay()];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, timezoneId: "America/Los_Angeles", locale: "en-US", serviceWorkers: "block" });
/* Fonts and SortableJS come from other hosts; the app runs without them, so the run does not wait on the network. */
await ctx.route((u) => !u.href.startsWith(URL0), (r) => r.abort());
const page = await ctx.newPage();
const errs = [];
page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED|ERR_INTERNET_DISCONNECTED/.test(m.text())) errs.push("console: " + m.text().slice(0, 400)); });
page.on("pageerror", (e) => errs.push("page error: " + e.message));
const ready = () => page.waitForFunction(() => !!window.__CB && document.querySelector("#save-status") && document.querySelector("#save-status").getAttribute("data-state") !== "connecting", null, { timeout: 20000 });
const log = []; const t0 = Date.now(); let taps = 0; const timing = [];
{

  const openApp = async (iso, hhmm) => {
    /* Close the app before the clock moves. A page still open when the clock jumps would stamp its last saves
       with the later time, which no phone does; the next opening would then treat them as newer than its own
       first entries and redraw the screen under the user's finger. */
    if (page.url() !== "about:blank") await page.goto("about:blank");
    await page.clock.setFixedTime(at(iso, hhmm));
    const t = Date.now();
    await page.goto(URL0);
    try { await ready(); } catch (e) {
      console.log("  !! " + iso + "  the app did not start within 20 s when opened at " + hhmm + (errs.length ? ": " + errs.join(" | ") : " (no page error was reported)"));
      await browser.close(); server.close(); process.exit(1);
    }
    timing.push(Date.now() - t);
    const shown = await page.evaluate(() => window.__CB.todayDate());
    if (String(shown) !== iso) note(iso, "opened at " + hhmm + " Pacific but the app thinks today is " + shown);
    const tabNow = await page.evaluate(() => (document.querySelector("#tabbar [aria-current=page], #tabbar .is-on, #tabbar [aria-selected=true]") || {}).id || "");
    if (!/today/.test(tabNow)) { const b = page.locator("#tb-today"); if (await b.count()) await b.tap(); }
    await page.waitForTimeout(120);
  };
  const tap = async (loc, what, iso) => {
    try { await loc.tap({ timeout: 4000 }); taps++; return true; } catch (e) {
      /* Say what was in the way (an open dialog, or whatever sits on top of the target), then close it and go on. */
      const why = await loc.evaluate((el) => {
        const ov = document.querySelector("#overlay"); const dlg = document.querySelector("dialog[open]") || (ov && !ov.hidden ? document.querySelector("#dialog") : null);
        const b = el.getBoundingClientRect(); const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        const name = (x) => (x ? x.tagName.toLowerCase() + (x.id ? "#" + x.id : "") + (typeof x.className === "string" && x.className ? "." + x.className.trim().split(/\s+/).slice(0, 2).join(".") : "") : "nothing");
        return (dlg ? "a dialog is open (" + name(dlg) + ": " + dlg.innerText.replace(/\s+/g, " ").slice(0, 80) + "); " : "") + "on top of it: " + name(top) + "; visible " + (b.width > 0 && b.height > 0) + " at y=" + Math.round(b.top);
      }, null, { timeout: 2000 }).catch(() => "the target is gone");
      note(iso, "could not tap " + what + ": " + why);
      await page.keyboard.press("Escape").catch(() => {});
      return false;
    }
  };
  const scan = async (iso, where) => {
    const r = await page.evaluate(() => {
      const panel = document.querySelector(".panel:not([hidden])") || document.body;
      const text = document.body.innerText;
      const bad = (text.match(/[^\n]{0,40}(?:\bNaN\b|\bundefined\b|\[object |\bnull\b|Infinity)[^\n]{0,40}/g) || []).slice(0, 3);
      const wide = [];
      if (document.documentElement.scrollWidth > window.innerWidth + 1) {
        document.querySelectorAll("body *").forEach((el) => { const b = el.getBoundingClientRect(); if (b.width > 0 && b.right > window.innerWidth + 1 && wide.length < 3 && getComputedStyle(el).position !== "fixed") wide.push(el.tagName + "#" + el.id + "." + String(el.className).slice(0, 30) + " right=" + Math.round(b.right)); });
      }
      return { bad: bad, over: document.documentElement.scrollWidth - window.innerWidth, wide: wide, panel: panel.id };
    });
    r.bad.forEach((b) => note(iso, where + ": odd text \u201c" + b.replace(/\s+/g, " ") + "\u201d"));
    if (r.over > 1) note(iso, where + ": page scrolls sideways by " + r.over + " px (" + r.wide.join("; ") + ")");
    while (errs.length) note(iso, where + ": " + errs.shift());
  };

  /* ---- the day's option */
  const chooseOption = async (iso) => {
    const card = page.locator("#t-opts");
    if (!(await card.count())) return { rec: null, chosen: null };
    const info = await page.evaluate(() => { const r = window.__CB.recommendDay(window.__CB.todayDate()); return r ? { cur: r.cur && r.cur.id, best: r.best && r.best.opt.id, why: r.why, ids: r.rows.map((x) => x.opt.id + ":" + x.score), need: r.need, logging: r.logging } : null; });
    if (!info) return { rec: null, chosen: null };
    const shownRec = await page.evaluate(() => { const b = document.querySelector("#t-opts .to-opt[data-rec=\"1\"]"); return b ? b.id.replace("opt-", "") : null; });
    if (shownRec !== info.best) note(iso, "option card marks " + shownRec + " as recommended but recommendDay says " + info.best);
    let want = info.cur; const x = rnd();
    if (x < P.follow) want = info.best; else if (x < P.follow + P.alt) want = pick(info.ids).split(":")[0];
    if (want && want !== info.cur) {
      if (!(await card.evaluate((d) => d.open))) await tap(page.locator("#t-opts-sum"), "the options summary", iso);
      await tap(page.locator("#opt-" + want), "option " + want, iso);
      await page.waitForTimeout(150);
      const now = await page.evaluate(() => { const r = window.__CB.recommendDay(window.__CB.todayDate()); return r && r.cur && r.cur.id; });
      if (now !== want) note(iso, "chose option " + want + " but the day now reads as " + now);
    }
    if ((PERSONA === "plan" || PERSONA === "keen") && !/_std$/.test(info.best)) note(iso, "a user who does everything as planned is recommended " + info.best + ": " + info.why);
    return { rec: info.best, chosen: want, cur: info.cur, why: info.why, scores: info.ids.join(" ") };
  };

  /* ---- one gym (or speed) session */
  const doLift = async (iso, sid) => {
    const sess = page.locator("#tss-" + sid);
    const wu = sess.locator("input[id^=twuc-]"); if (await wu.count() && rnd() < 0.8) await tap(wu.first(), "warm-up box", iso);
    const uids = await sess.locator("article.t-ex").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-uid")));
    let done = 0; let total = 0; let skipped = 0;
    for (const uid of uids) {
      const art = page.locator("#tx-" + uid);
      /* An exercise waiting its turn is folded to one line. The one whose turn has come opens by itself a frame
         or two after the last tick (so two frames pass first); any other opens on a tap on its line, as a user
         would open it. */
      const folded = () => art.evaluate((el) => el.classList.contains("is-waiting") && el.classList.contains("is-folded")).catch(() => false);
      if (await folded()) await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));
      if (await folded()) {
        await tap(art.locator(".t-ex-sum"), "the folded line of " + uid, iso); await page.waitForTimeout(60);
        if (!(await art.locator(".set-row").first().isVisible().catch(() => false))) note(iso, "the folded exercise " + uid + " did not open on a tap");
      }
      if (rnd() < P.skipEx) {
        if (await tap(page.locator("#tmenu-" + uid), "the menu of " + uid, iso)) { const sk = page.locator("#tskip-" + uid); if (await sk.count()) { await tap(sk, "Skip exercise", iso); skipped++; await page.waitForTimeout(80); continue; } else await page.keyboard.press("Escape"); }
      }
      const target = await art.locator(".t-target").innerText().catch(() => "");
      const tw = (target.match(/(\d+(?:\.\d+)?)\s*lb/) || [])[1]; const tr = (target.match(/[×x]\s*(\d+)/) || [])[1]; const trpe = (target.match(/RPE\s*(\d+(?:\.5)?)/) || [])[1];
      const rows = await art.locator(".set-row").evaluateAll((xs) => xs.map((x) => x.id));
      const leaveLast = rnd() < 0.05;
      for (let i = 0; i < rows.length; i++) {
        total++;
        if (leaveLast && i === rows.length - 1) continue;
        const row = page.locator("#" + rows[i]);
        const quick = rnd() < P.quick;
        if (!quick) {
          const w = row.locator("input[id^=tw-]"); if (await w.count() && await w.isVisible()) { await w.fill(String(tw ? Number(tw) + pick([0, 0, 0, 5, -5]) : 40 + 5 * Math.floor(rnd() * 20))); taps++; }
          const r = row.locator("input[id^=tr-]"); if (await r.count() && await r.isVisible()) { await r.fill(String(tr ? Math.max(1, Number(tr) + pick([0, 0, 0, -1, 1])) : 8)); taps++; }
        }
        const ok = await tap(row.locator(".done-btn"), "Done on " + rows[i], iso);
        if (ok) {
          done++;
          const rc = row.locator(".rpe-cell");
          if (await rc.count() && rnd() < 0.7) {
            const ask = page.locator("#" + rows[i].replace("trow-", "tpa-"));
            if (!(await ask.count()) || !(await ask.isVisible())) await tap(rc, "the RPE cell of " + rows[i], iso);
            const v = Math.min(10, Math.max(6, Math.round(Number(trpe || 7) + pick([0, 0, 1, -1]))));
            const chip = page.locator("#" + rows[i].replace("trow-", "tpc-") + "-" + v);
            if (await chip.count()) await tap(chip, "RPE " + v + " on " + rows[i], iso); else note(iso, "no RPE chip " + v + " for " + rows[i]);
          }
        }
      }
    }
    return { done: done, total: total, skipped: skipped };
  };
  const doTimed = async (iso, sid, minutes) => {
    const sess = page.locator("#tss-" + sid);
    for (const box of await sess.locator("input[type=checkbox][id^=tc-]").all()) if (rnd() < 0.9) await tap(box, "a box in " + sid, iso);
    const wu = sess.locator("input[id^=twuc-]"); if (await wu.count() && rnd() < 0.6) await tap(wu.first(), "warm-up box", iso);
    const d = sess.locator("#tsd-" + sid);
    if (await d.count()) {
      await tap(d, "Done on " + sid, iso);
      const m = sess.locator("#tsm-" + sid); if (await m.count() && await m.isVisible() && rnd() < 0.7) { await m.fill(String(minutes)); await m.blur(); taps++; }
      const chips = sess.locator("button[id^=tsr-" + sid + "-]"); const n = await chips.count(); if (n && rnd() < 0.7) await tap(chips.nth(Math.floor(rnd() * n)), "an effort chip in " + sid, iso);
      const pressed = await d.getAttribute("aria-pressed").catch(() => null);
      if (pressed !== "true") note(iso, sid + ": Done was tapped but reads aria-pressed=" + pressed);
    }
  };

  for (let day = 0; day < WEEKS * 7; day++) {
    const iso = addDays(FROM, day); const dow = dowOf(iso); const wk = Math.floor(day / 7) + 1;
    const rec = { date: iso, dow: dow, wk: wk };
    /* morning */
    await openApp(iso, dow === "sat" || dow === "sun" ? "07:10" : "05:45");
    if (rnd() < P.weigh) { const bw = page.locator("#tbw"); if (await bw.count()) { await bw.fill((214 + rnd() * 3).toFixed(1)); await bw.blur(); taps++; } else note(iso, "no morning weight field"); }
    const meals = await page.locator("#t-meals input[type=checkbox]").all(); if (meals.length && rnd() < P.meals) await tap(meals[0], "breakfast box", iso);
    await scan(iso, "morning");
    if (rnd() < P.skipDay) { rec.skipped = true; log.push(rec); if (day % 7 === 6) await weekly(); continue; }

    /* session time */
    const hh = { mon: "16:35", tue: "16:35", wed: "18:05", thu: "16:35", fri: "17:30", sat: "09:05", sun: "08:35" }[dow];
    await openApp(iso, hh);
    Object.assign(rec, await chooseOption(iso));
    const sessions = await page.locator("#t-body section.t-sess").evaluateAll((xs) => xs.map((x) => ({ id: x.id.replace("tss-", ""), cls: x.className })));
    rec.sessions = sessions.map((s) => s.id).filter((s) => !/night|meals|checkin|prep/.test(s)).join("+");
    for (const s of sessions) {
      if (/t-lift/.test(s.cls)) rec.lift = await doLift(iso, s.id);
      else if (/t-tennis/.test(s.cls)) await doTimed(iso, s.id, pick([75, 90, 90, 105, 120]));
      else if (/t-z2|t-hiit|t-cardio/.test(s.cls)) await doTimed(iso, s.id, pick([20, 20, 25, 30]));
    }
    await page.waitForTimeout(200);
    const before = await page.evaluate(() => ({ done: document.querySelectorAll("#t-body .done-btn[aria-pressed=true]").length, sess: document.querySelectorAll("#t-body .t-sess-done[aria-pressed=true]").length, strip: (document.querySelector("#t-strip") || {}).innerText }));
    await scan(iso, "session");

    /* evening: reopen, check everything is still there, tick recovery and meals, Sunday check-in */
    await openApp(iso, "20:30");
    const after = await page.evaluate(() => ({ done: document.querySelectorAll("#t-body .done-btn[aria-pressed=true]").length, sess: document.querySelectorAll("#t-body .t-sess-done[aria-pressed=true]").length, strip: (document.querySelector("#t-strip") || {}).innerText }));
    if (after.done !== before.done || after.sess !== before.sess) note(iso, "after reopening, ticked sets " + before.done + " -> " + after.done + ", sessions done " + before.sess + " -> " + after.sess);
    rec.strip = String(after.strip || "").replace(/\s+/g, " ").slice(0, 90);
    for (const box of await page.locator("#t-body section.t-recovery input[type=checkbox], #t-body section.t-life input[type=checkbox]").all()) if (rnd() < P.recov) await tap(box, "a recovery box", iso);
    for (const box of (await page.locator("#t-meals input[type=checkbox]").all()).slice(1)) if (rnd() < P.meals) await tap(box, "a meal box", iso);
    if (await page.locator("#t-checkin").count()) {
      const lowWeek = rnd() < P.low;
      for (const k of ["sleep", "soreness", "stress", "energy"]) { const chips = page.locator("button[id^=tci-" + k + "-]"); const n = await chips.count(); if (n) await tap(chips.nth(lowWeek ? Math.floor(rnd() * 3) : 2 + Math.floor(rnd() * (n - 2))), "check-in " + k, iso); else note(iso, "no check-in chips for " + k); }
      rec.low = lowWeek;
      if (rnd() < 0.5) { await page.locator("#tci-notes").fill("Week " + wk + ": legs " + pick(["fresh", "heavy", "fine"]) + ", serve " + pick(["sharp", "flat"]) + "."); taps++; }
      await tap(page.locator("#tci-save"), "Save check-in", iso); rec.checkin = true;
    }
    await scan(iso, "evening");
    log.push(rec);
    if (day % 7 === 6) await weekly();

    async function weekly() {
      for (const t of ["week", "progress", "meals", "tennis", "more"]) {
        const b = page.locator("#tb-" + t);
        if (await b.count() && await b.isVisible()) await tap(b, "tab " + t, iso);
        else { const more = page.locator("#tb-more"); if (await more.count()) await more.tap().catch(() => {}); await page.evaluate((x) => window.__CB.setTab(x), t); }
        await page.waitForTimeout(200);
        await scan(iso, "tab " + t);
      }
      const size = await page.evaluate(async () => { let n = 0; for (const k of Object.keys(localStorage)) n += k.length + localStorage.getItem(k).length; let idb = []; try { idb = (await indexedDB.databases()).map((d) => d.name); } catch (e) {} return { ls: n, idb: idb }; });
      const c = await page.evaluate((w) => { const c = window.__CB.countWeek(w); return { tennis: c.minutes && c.minutes.tennis, z2: c.minutes && c.minutes.z2, contacts: c.contacts, rest: c.restDays }; }, wk).catch(() => ({}));
      console.log("week " + pad(wk) + " done \u00b7 " + Math.round((Date.now() - t0) / 1000) + " s \u00b7 " + taps + " taps \u00b7 storage " + Math.round(size.ls / 1024) + " kB" + (size.idb.length ? " + idb " + size.idb.join(",") : "") + " \u00b7 reload " + Math.round(timing.slice(-21).reduce((a, b) => a + b, 0) / Math.min(21, timing.length)) + " ms \u00b7 planned " + JSON.stringify(c));
    }
  }
  if (process.argv.includes("--table")) log.forEach((r) => {
    if (r.skipped) { console.log(r.date + " " + r.dow + " w" + r.wk + " (skipped day)"); return; }
    const sets = r.lift ? r.lift.done + "/" + r.lift.total + " sets" + (r.lift.skipped ? ", " + r.lift.skipped + " skipped" : "") : "";
    console.log(r.date + " " + r.dow + " w" + r.wk + " rec " + r.rec + (r.chosen !== r.rec ? " CHOSE " + r.chosen : "") + (r.cur !== r.chosen ? " (was " + r.cur + ")" : "") + " | " + sets + " | " + r.strip);
    if (r.rec && !/_std$/.test(r.rec)) console.log("      why: " + r.why + "\n      scores: " + r.scores);
  });
  console.log("\n" + log.length + " days simulated, " + taps + " taps and entries, " + problems.length + " problems");
  const uniq = {}; problems.forEach((p) => { const k = p.slice(12).replace(/\d+/g, "N").slice(0, 110); (uniq[k] = uniq[k] || []).push(p.slice(0, 10)); });
  Object.keys(uniq).forEach((k) => console.log("  [" + uniq[k].length + "x, first " + uniq[k][0] + "] " + k));
}
await browser.close(); server.close();
process.exit(problems.length ? 1 : 0);
