/* Court & Spring: changes to the Court & Barbell page (its HTML, CSS and script), each an exact replacement that
   must match the expected number of times, so a change in the baseline stops the build instead of passing
   unnoticed. */
import fs from "node:fs";
const R = String.raw;
const here = (name) => fs.readFileSync(new URL("./" + name, import.meta.url), "utf8").trim();

/* [from, to, count]; count "+" means one or more. */
export const PATCHES = [
  /* ---------------------------------------------------------------- names, storage, files */
  ["court-barbell.", "court-spring.", "+"],
  ["court-and-barbell", "court-and-spring", "+"],
  ["Court & Barbell", "Court & Spring", "+"],
  ["Court &amp; Barbell", "Court &amp; Spring", "+"],
  ["Court Barbell", "Court Spring", "+"],
  ["Run build.py to create the planner.", "Run tools/build.mjs to create the planner.", 1],
  ["Dylan's year of lifting and tennis, 52 weeks in four cycles: today's sessions with their loads, the week, meals and progress.",
    "Dylan's tennis and plyometric year, 40 weeks in three cycles: today's sessions with their jumps and loads, the week, meals and progress.", 1],

  /* ---------------------------------------------------------------- header: the mark is three rising steps and a ball */
  [`.brand-mark { display: flex; align-items: center; gap: 2px; }`, `.brand-mark { display: flex; align-items: flex-end; gap: 2px; height: 22px; }`, 1],
  [`.brand-mark i { display: block; width: 5px; border-radius: 2px; }`, `.brand-mark i { display: block; width: 5px; border-radius: 2px; background: var(--board-muted); }`, 1],
  [`.brand-mark i:nth-child(1) { height: 22px; background: var(--pl-45); }`, `.brand-mark i:nth-child(1) { height: 8px; }`, 1],
  [`.brand-mark i:nth-child(2) { height: 18px; background: var(--pl-35); }`, `.brand-mark i:nth-child(2) { height: 14px; }`, 1],
  [`.brand-mark i:nth-child(3) { height: 14px; background: var(--pl-25); }`, `.brand-mark i:nth-child(3) { height: 20px; }`, 1],
  [`.brand-mark b { display: block; width: 14px; height: 3px; background: var(--board-muted); border-radius: 2px; }`, `.brand-mark b { display: block; width: 9px; height: 9px; background: var(--board-ball); border-radius: 50%; align-self: flex-start; margin-left: 1px; }`, 1],

  /* ---------------------------------------------------------------- header: one lift */
  [`      <label class="field" for="e1rm-bench"><span>Bench<span class="lg"> e1RM (lb)</span></span><input type="number" id="e1rm-bench" inputmode="decimal" min="45" max="1500" step="5"><em class="ratio" id="ratio-bench"></em></label>\n`, "", 1],
  [`      <label class="field" for="e1rm-deadlift"><span>Deadlift<span class="lg"> e1RM (lb)</span></span><input type="number" id="e1rm-deadlift" inputmode="decimal" min="45" max="1500" step="5"><em class="ratio" id="ratio-deadlift"></em></label>\n`, "", 1],
  [`<span id="e1rm-def">e1RM = estimated 1-rep max. Change one and every load updates.</span>`, `<span id="e1rm-def">e1RM = estimated 1-rep max. Change it and every squat load updates.</span>`, 1],
  [`"e1RM = estimated 1-rep max. Change one and every load updates."`, `"e1RM = estimated 1-rep max. Change it and every squat load updates."`, 1],
  [`.lifts-form { display: grid; grid-template-columns: repeat(4, minmax(0, 7.2rem)); gap: 10px; align-items: end; }`, `.lifts-form { display: grid; grid-template-columns: repeat(2, minmax(0, 7.2rem)); gap: 10px; align-items: end; }`, 1],
  [`  .lifts-form { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }`, `  .lifts-form { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }`, 1],
  [`<section class="intro" aria-label="Athlete and lifts">`, `<section class="intro" aria-label="Athlete and squat">`, 1],
  [R`  $("#athlete-where").textContent = "Lifts at " + gym.replace(/\s*\(.*\)$/, "") + " \u00b7 Tennis at Eugene Swim & Tennis Club, 11 indoor courts \u00b7 Works Mon\u2013Fri 7:00\u20134:00";`,
    R`  $("#athlete-where").textContent = "Gym at " + gym.replace(/\s*\(.*\)$/, "") + " \u00b7 Matches at Eugene Swim & Tennis Club, 11 indoor courts \u00b7 Works Mon\u2013Fri 7:00\u20134:00";`, 1],
  [R`  rtt.textContent = "Total " + fmtInt(tot) + " lb = " + (tot / bw).toFixed(2) + " \u00d7 bodyweight";`,
    R`  rtt.textContent = "Squat = " + (tot / bw).toFixed(2) + " \u00d7 bodyweight";`, 1],

  /* ---------------------------------------------------------------- one barbell lift */
  [`const LIFTS = ["squat", "bench", "deadlift"];\nconst LIFT_LABEL = { squat: "Squat", bench: "Bench", deadlift: "Deadlift" };`,
    `const LIFTS = ["squat"];\nconst LIFT_LABEL = { squat: "Squat" };\n/* The test days (spec.powerTestWeeks: {week, cycle, date}): the Thursday of each taper week, with the power tests\n   and one squat single. They are ordinary sessions, not meets, so TEST_DAYS stays empty. */\nconst PT_WEEKS = (Array.isArray(SPEC.powerTestWeeks) ? SPEC.powerTestWeeks : []).filter((t) => t && typeof t === "object" && isNum(t.week) && typeof t.date === "string").slice().sort((a, b) => a.week - b.week);`, 1],
  [`function emptyLogs() { return { lifts: { squat: [], bench: [], deadlift: [] }, bodyweight: [], tennis: [], test: {} }; }`,
    `function emptyLogs() { return { lifts: { squat: [] }, bodyweight: [], tennis: [], test: {} }; }`, 1],
  [`const HEAVY_LOWER = { squat: 1, deadlift: 1, pause_squat: 1, ssb_squat: 1, deficit_dl: 1, block_pull: 1, test_squat: 1, test_deadlift: 1 };`,
    `const HEAVY_LOWER = { squat: 1, pause_squat: 1, ssb_squat: 1 };`, 1],
  [`return PLAN_VER + "|" + e.squat + "," + e.bench + "," + e.deadlift + "|" +`, `return PLAN_VER + "|" + e.squat + "|" +`, 1],
  [`  const out = { squat: null, bench: null, deadlift: null, dates: [] };`, `  const out = { squat: null, dates: [] };`, 1],
  [`  L.push("e1RM: squat " + state.e1rm.squat + " lb, bench " + state.e1rm.bench + " lb, deadlift " + state.e1rm.deadlift + " lb. Bodyweight " + state.bodyweight + " lb.", "");`,
    `  L.push("Squat e1RM " + state.e1rm.squat + " lb. Bodyweight " + state.bodyweight + " lb.", "");`, 1],
  [R`  return "e1RM " + st.e1rm.squat + " / " + st.e1rm.bench + " / " + st.e1rm.deadlift + " lb \u00b7 bodyweight "`, R`  return "squat e1RM " + st.e1rm.squat + " lb \u00b7 bodyweight "`, 1],
  [`const COMP_LIFT = { squat: "squat", bench: "bench", deadlift: "deadlift", test_squat: "squat", test_bench: "bench", test_deadlift: "deadlift" };`,
    `const COMP_LIFT = { squat: "squat" };`, 1],
  [`    const best = { squat: {}, bench: {}, deadlift: {} };`, `    const best = { squat: {} };`, 1],
  [`const TYPE_LABEL = { lift: "Lift", tennis: "Tennis", hiit: "HIIT", z2: "Zone 2", recovery: "Recovery", rest: "Rest", life: "Life", test: "Test", warmup: "Warm-up" };`,
    `const TYPE_LABEL = { lift: "Gym", tennis: "Tennis", hiit: "HIIT", z2: "Zone 2", recovery: "Recovery", rest: "Rest", life: "Life", test: "Test", warmup: "Warm-up", ptest: "Power test" };`, 1],
  [`  lift: { title: "Extra lift", location: "West Coast Strength", time: "4:30-5:30 pm", durationMin: 60, items: [] },`,
    `  lift: { title: "Extra gym session", location: "West Coast Strength", time: "4:30-5:30 pm", durationMin: 60, items: [] },`, 1],

  /* ---------------------------------------------------------------- a slot whose exercise changes with the block */
  [`  if (main) { const v = (main.variantByWeek || {})[wkKey(w)]; if (v && LIB[v.exId]) { exId = v.exId; variant = v; } }\n`,
    `  if (main) { const v = (main.variantByWeek || {})[wkKey(w)]; if (v && LIB[v.exId]) { exId = v.exId; variant = v; } }\n` +
    `  /* A slot whose exercise changes with the block (spec.accRx[key].exByBlock): box jumps in block 1, countermovement\n     jumps in block 2, drop jumps in block 3. */\n` +
    `  if (!main && rk) { const slot = getOwn(SPEC.accRx, rk); const by = slot && isObj(slot.exByBlock) ? getOwn(slot.exByBlock, rxBlockKey(slot, w)) : null; if (typeof by === "string" && LIB[by]) exId = by; }\n`, 1],

  /* ---------------------------------------------------------------- jump contacts */
  [`function computeWeek(w, layoutOverride) {\n`,
    `/* Jump contacts of one prescription line: sets x reps (the top of a range), doubled when the reps are written per\n   side or per leg. Only exercises the library marks with contacts count (spec.library[].contacts per rep). */\n` +
    `function contactsOf(ex, ln) {\n` +
    `  const per = ex && isNum(ex.contacts) ? ex.contacts : 0;\n` +
    `  if (!per || !ln || !isNum(ln.sets) || ln.sets <= 0) return 0;\n` +
    `  const t = String(ln.reps == null ? "" : ln.reps);\n` +
    `  const nums = t.match(/\\d+/g);\n` +
    `  if (!nums) return 0;\n` +
    `  return Math.round(ln.sets * Math.max.apply(null, nums.map(Number)) * per * (/\\/\\s*(side|leg)\\b|\\b(per|each)\\s+(side|leg)\\b/i.test(t) ? 2 : 1));\n` +
    `}\n` +
    `function computeWeek(w, layoutOverride) {\n`, 1],
  [`  let trainingMin = 0; let restDays = 0;\n  const resolved = dict();\n`, `  let trainingMin = 0; let restDays = 0; let contacts = 0;\n  const resolved = dict();\n`, 1],
  [`              if (hit) hit.value += v; else list.push({ uid: r.uid, day: d, name: r.ex.name, value: v });\n            });\n          });\n          if (any) {`,
    `              if (hit) hit.value += v; else list.push({ uid: r.uid, day: d, name: r.ex.name, value: v });\n            });\n            contacts += contactsOf(r.ex, ln);\n          });\n          if (any) {`, 1],
  [`  return { muscles: totals, power: power, minutes: mins, contrib: contrib, pcontrib: pcontrib, days: days, restDays: restDays, trainingMin: trainingMin, resolved: resolved };`,
    `  return { muscles: totals, power: power, minutes: mins, contrib: contrib, pcontrib: pcontrib, days: days, restDays: restDays, trainingMin: trainingMin, resolved: resolved, contacts: contacts };`, 1],
  [R`  const mn = c.minutes;
  add(tp, trow("t-tennis",`,
    R`  const mn = c.minutes;
  /* Jump contacts sit with the power targets: landings this week against the plan's guide. */
  const jc = Array.isArray(ct.jumpContacts) ? ct.jumpContacts : null;
  if (jc) add(side, trow("t-jumps", "Jump contacts", c.contacts + " \u00b7 guide " + jc[0] + "\u2013" + jc[1], c.contacts, jc[0], jc[1], c.contacts < jc[0] ? (c.contacts ? "low" : "none") : c.contacts > jc[1] ? "high" : "ok"));
  add(tp, trow("t-tennis",`, 1],
  [R`  const hiitRow = trow("t-hiit", "HIIT sessions", mn.hiit_sessions`, R`  const hiitRow = trow("t-hiit", "Intervals (optional)", mn.hiit_sessions`, 1],
  [R`  add(tp, trow("t-lift", "Lifting sessions", String(mn.lift_sessions), null, null, null, null, mn.lift_sessions));`, R`  add(tp, trow("t-lift", "Gym sessions", String(mn.lift_sessions), null, null, null, null, mn.lift_sessions));`, 1],
  [R`"HIIT row: " + mn.hiit + " min over " + mn.hiit_sessions + " session" + (mn.hiit_sessions === 1 ? "" : "s") + ". Optional walks are not counted."`,
    `"Jump contacts count the landings planned in the gym; tennis adds its own. Optional walks are not counted."`, 1],
  [R`" min \u00b7 " + c.minutes.lift_sessions + " lifting sessions \u00b7 " + c.restDays + " rest days", "");`,
    R`" min \u00b7 " + c.minutes.lift_sessions + " gym sessions \u00b7 " + (c.contacts || 0) + " jump contacts \u00b7 " + c.restDays + " rest days", "");`, 1],
  [R`"Taper week: volume drops on purpose so you arrive fresh for Saturday\u2019s test."`, R`"Taper week: volume drops on purpose so you arrive fresh for Thursday\u2019s tests."`, 1],

  /* ---------------------------------------------------------------- test days are ordinary sessions */
  [`  if (isTestWeek(w) || b === "T") return "Taper and mock-meet week";`, `  if (isTestWeek(w) || b === "T") return "Taper and test week";`, 1],
  ["Mock meets", "Test days", "+"], ["Mock meet", "Test day", "+"], ["mock meets", "test days", "+"], ["mock meet", "test day", "+"], ["mock-meet", "test-day", "+"], ["Mock-meet", "Test-day", "+"],
  [`  if (!TEST_DAYS.length) return null;\n  const res = resolveToday();\n  const due = res.state === "during" ? meetDueOn(res.today) : null;`,
    `  if (!TEST_DAYS.length) {\n` +
    `    if (!PT_WEEKS.length) return null;\n` +
    `    const res0 = resolveToday();\n` +
    `    const next0 = res0.state === "after" ? null : PT_WEEKS.find((t) => t.date >= res0.today) || null;\n` +
    `    const s0 = h("section", { class: "more-sec", id: "more-meet", "aria-labelledby": "more-meet-h" }, h("h3", { id: "more-meet-h" }, "Test days"));\n` +
    `    add(s0, h("p", { id: "more-meet-text" }, next0 ? "Next test day: " + shortDate(next0.date) + " (week " + next0.week + "). Jump, throw and shuttle tests, then one squat single." : "All " + numWord(PT_WEEKS.length) + " test days are behind you."));\n` +
    `    add(s0, h("div", { class: "row-btns more-tools" }, h("button", { type: "button", class: "btn", id: "more-power", onclick: () => setTab("progress", "power-log") }, "Power tests"), h("button", { type: "button", class: "btn", id: "more-year", onclick: () => setTab("progress", "year") }, "Year overview")));\n` +
    `    return s0;\n` +
    `  }\n  const res = resolveToday();\n  const due = res.state === "during" ? meetDueOn(res.today) : null;`, 1],
  [`      add(card, meet);\n    }\n    add(grid, card);`,
    `      add(card, meet);\n    }\n` +
    `    const pt = td ? null : PT_WEEKS.find((t) => t.week >= c.firstWeek && t.week <= c.lastWeek) || null;\n` +
    `    if (pt) { const tt = testTarget("squat", pt.week); add(card, h("div", { class: "yr-meet", id: "yr-test-" + pt.week }, h("p", { class: "yr-meet-when" }, h("b", null, "Test day: "), shortDate(pt.date) + " (week " + pt.week + "): power tests and one squat single." + (tt ? " Squat target " + testTargetWords(tt) + "." : "")))); }\n` +
    `    add(grid, card);`, 1],
  [`  return TEST_DAYS.find((td) => td.week >= nowW) || TEST_DAYS[TEST_DAYS.length - 1] || null;`,
    `  const list = TEST_DAYS.length ? TEST_DAYS : PT_WEEKS;\n  return list.find((td) => td.week >= nowW) || list[list.length - 1] || null;`, 1],
  [`  const targets = TEST_DAYS.map((td) => testTarget(lift, td.week)).filter(Boolean);`, `  const targets = (TEST_DAYS.length ? TEST_DAYS : PT_WEEKS).map((td) => testTarget(lift, td.week)).filter(Boolean);`, 1],
  [`return "week " + tt.week + " meet " + testTargetWords(tt)`, `return "week " + tt.week + " test " + testTargetWords(tt)`, 1],
  [`text: "W" + tt.week + " meet" }));`, `text: "W" + tt.week + " test" }));`, 1],
  [`"Week " + tt.week + " meet: target " + testTargetWords(tt)`, `"Week " + tt.week + " test: target " + testTargetWords(tt)`, 1],
  [`h("span", null, "Week " + tt.week + " meet" + (r ? `, `h("span", null, "Week " + tt.week + " test" + (r ? `, 1],
  [`    else add(body, renderCheckRow(date, r, checkField(sv.type)));\n  });`,
    `    else add(body, renderCheckRow(date, r, checkField(sv.type)));\n  });\n` +
    `  /* Test day: the numbers go in the Power tests log. */\n` +
    `  if (rs.some((r) => r.ex && r.ex.type === "ptest")) add(body, h("div", { class: "row-btns pt-links" }, h("button", { type: "button", class: "btn small", id: "pt-open-" + s.id, onclick: () => setTab("progress", "power-log") }, "Log power tests")));`, 1],

  /* ---------------------------------------------------------------- wording */
  [`function progressText(st) { return st.ex[1] ? st.ex[0] + " of " + st.ex[1] + " exercise" + (st.ex[1] === 1 ? "" : "s") + " \\u00b7 " + st.sets[0] + " of " + st.sets[1] + " sets" : "No lifting today"; }`,
    `function progressText(st) { return st.ex[1] ? st.ex[0] + " of " + st.ex[1] + " exercise" + (st.ex[1] === 1 ? "" : "s") + " \\u00b7 " + st.sets[0] + " of " + st.sets[1] + " sets" : "No gym work today"; }`, 1],
  [`"-week plan for lifting and tennis"`, `"-week plan for tennis, jumps and the squat"`, 1],
  [R`. Today shows the day\u2019s sessions with the loads from your e1RMs; tick sets as you go."`, R`. Today shows the day\u2019s sessions with the squat load from your e1RM; tick sets as you go."`, 1],
  [R`"every lift stops at RPE 7 or below. Note each main-lift set\u2019s load and RPE; they confirm your e1RMs."`, R`"the squat stops at RPE 7 or below. Note each squat set\u2019s load and RPE; they confirm your e1RM."`, 1],
  [R`"Keep one heavy top set of each main lift and drop accessories first."`, R`"Keep Monday\u2019s squat top set and one short jump session, and drop machine work first."`, 1],
  [`a simple way to compare lifting and tennis (Foster et al., 2001).`, `a simple way to compare gym work and tennis (Foster et al., 2001).`, 1],
  [R`const RHYTHM_DAYS = [["workday", "Workdays", "Mon\u2013Fri"], ["saturday", "Saturday", "Match day"], ["sunday", "Sunday", "Prep day"]];`,
    R`const RHYTHM_DAYS = [["workday", "Workdays", "Mon\u2013Fri"], ["saturday", "Saturday", "Match day"], ["sunday", "Sunday", "Match and prep day"]];`, 1],
  [R`"Wednesday skill \u00b7 Saturday match play \u00b7 Sunday serve and return"`, R`"Three matches a week: Wednesday evening \u00b7 Saturday morning \u00b7 Sunday morning"`, 1],
  [`" is the goal. Plan for " + tMin + " minutes a week at Eugene Swim & Tennis Club."`, `" is the goal. Plan for three matches and " + tMin + " minutes a week at Eugene Swim & Tennis Club."`, 1],
  ["Per 12 weeks", "Per 13 weeks", 2],
  [`const REF_TOPIC_ORDER = ["Training design", "Effort and loading",`, `const REF_TOPIC_ORDER = ["Training design", "Plyometrics", "Effort and loading",`, 1],

  /* ---------------------------------------------------------------- roadmap: power-test milestones */
  [`  if (Array.isArray(ROADMAP.notes) && ROADMAP.notes.length) add(rs, h("ul", { class: "plain-list prose" },`,
    `  if (Array.isArray(ROADMAP.power) && ROADMAP.power.length) add(rs, [h("h4", null, "Power-test milestones"), h("div", tblWrap("Power-test milestones"), h("table", null, h("thead", null, h("tr", null, h("th", null, "When"), h("th", null, "Target"), h("th", null, "Note"))), h("tbody", null, ROADMAP.power.map((x) => h("tr", null, h("td", null, dashify(x.when || "")), h("td", null, h("b", null, dashify(x.target || ""))), h("td", null, dashify(x.note || "")))))))]);\n` +
    `  if (Array.isArray(ROADMAP.notes) && ROADMAP.notes.length) add(rs, h("ul", { class: "plain-list prose" },`, 1],

  /* ---------------------------------------------------------------- progress: the power tests log */
  [`  const grid = h("div", { class: "cols-3" });\n  LIFTS.forEach((l) => add(grid, renderLiftCard(l)));\n  add(panel, grid);`,
    `  const grid = h("div", { class: "cols-3" });\n  LIFTS.forEach((l) => add(grid, renderLiftCard(l)));\n  const pwLog = renderPowerLog(); if (pwLog) { pwLog.classList.add("span-2"); add(grid, pwLog); }\n  add(panel, grid);`, 1],
  [`@media (min-width: 900px) { .cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }`,
    `@media (min-width: 900px) { .cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } .cols-3 > .span-2 { grid-column: span 2; } }\n.cols-3 > .sec { margin: 0; align-self: start; align-content: start; }\n.pt-links { margin-top: 8px; }\n.pt-change { font-family: var(--font-mono); font-size: var(--fs-xs); white-space: nowrap; }\n.pt-change.is-up { color: var(--st-ok); } .pt-change.is-down { color: var(--st-low); }`, 1],
  [`function renderTennisLog() {\n  const tm = sec("Tennis metrics", tennisWhenText(), "tennis-log");\n  const MET = tennisMetrics();`,
    `/* Tennis metrics and power tests share logs.tennis (one entry a week, values by id). Deleting one kind's week\n   takes out its own values only; the entry goes when nothing is left. */\n` +
    `function dropLogValues(entryId, ids) {\n` +
    `  const e = state.logs.tennis.find((x) => x.id === entryId); if (!e) return;\n` +
    `  const v = Object.assign({}, e.v || {}); ids.forEach((k) => { delete v[k]; });\n` +
    `  if (Object.keys(v).length) e.v = v; else state.logs.tennis = state.logs.tennis.filter((x) => x.id !== entryId);\n` +
    `}\n` +
    `/* The power tests (tennis.json powerTests: {id, label, unit, how, better, min, max, step}). */\n` +
    `function powerMetrics() {\n` +
    `  const list = TENNIS_INFO && Array.isArray(TENNIS_INFO.powerTests) ? TENNIS_INFO.powerTests : [];\n` +
    `  return list.filter((m) => isObj(m) && typeof m.id === "string" && /^p_[A-Za-z0-9_]{1,29}$/.test(m.id)).map((m) => ({ id: m.id, label: String(m.label || m.id), unit: typeof m.unit === "string" ? m.unit : "", how: String(m.how || ""), lower: m.better === "lower",\n` +
    `    min: isNum(m.min) ? m.min : 0, max: isNum(m.max) ? Math.min(1000, m.max) : 1000, step: isNum(m.step) && m.step > 0 ? m.step : 0.1 }));\n` +
    `}\n` +
    `function renderPowerLog() {\n` +
    `  const MET = powerMetrics(); if (!MET.length) return null;\n` +
    `  const weeksTxt = PT_WEEKS.length ? "Test days: " + PT_WEEKS.map((t) => shortDate(t.date)).join(", ") : "Log them on each test day";\n` +
    `  const pl = sec("Power tests", weeksTxt, "power-log");\n` +
    `  const fmtV = (m, v) => (m.step < 0.1 ? v.toFixed(2) : String(v)) + (m.unit ? " " + m.unit : "");\n` +
    `  if (!ui.readOnly) {\n` +
    `    const nowW = weekOfDate(resolveToday().date) || ui.week;\n` +
    `    const wk = h("select", { id: "pt-week" }, weekOptions(PT_WEEKS.some((t) => t.week === ui.week) ? ui.week : nowW));\n` +
    `    const inputs = {};\n` +
    `    const form = h("form", { class: "log-form", id: "pt-form", onsubmit: (e) => {\n` +
    `      e.preventDefault();\n` +
    `      const n0 = Number(wk.value); const vals = {}; let any = false; let bad = false;\n` +
    `      MET.forEach((m) => { const inp = inputs[m.id]; if (inp.value === "") { inp.removeAttribute("aria-invalid"); return; } const v = Number(inp.value); if (!(v >= m.min && v <= m.max)) { inp.setAttribute("aria-invalid", "true"); bad = true; return; } inp.removeAttribute("aria-invalid"); vals[m.id] = Math.round(v * 100) / 100; any = true; });\n` +
    `      if (bad) { toast("Check the highlighted numbers."); return; }\n` +
    `      if (!any) { toast("Enter at least one test result."); return; }\n` +
    `      const ex = state.logs.tennis.find((x) => x.week === n0);\n` +
    `      if (ex) ex.v = Object.assign({}, ex.v || {}, vals); else state.logs.tennis.push({ id: rid("t-"), week: n0, v: vals });\n` +
    `      showFold("ptlog", n0);\n` +
    `      commit(); toast("Logged power tests for week " + n0 + ".");\n` +
    `    } }, h("label", { class: "field", for: "pt-week" }, h("span", null, "Week"), wk));\n` +
    `    MET.forEach((m) => { const inp = h("input", { type: "number", id: "pt-" + m.id, min: String(m.min), max: String(m.max), step: String(m.step), inputmode: "decimal", placeholder: m.unit }); inputs[m.id] = inp; add(form, h("label", { class: "field", for: "pt-" + m.id }, h("span", null, m.label + (m.unit ? " (" + m.unit + ")" : "")), inp)); });\n` +
    `    add(form, h("button", { type: "submit", class: "btn small primary" }, "Log tests"));\n` +
    `    add(pl, form);\n` +
    `  }\n` +
    `  const rows = state.logs.tennis.filter((e) => MET.some((m) => isNum((e.v || {})[m.id]))).sort((a, b) => a.week - b.week);\n` +
    `  /* Each test with a column per logged week, and the change from the first to the latest result. */\n` +
    `  const change = (m) => {\n` +
    `    const got = rows.filter((e) => isNum(e.v[m.id])); if (got.length < 2) return h("td", { class: "num" }, "-");\n` +
    `    const a = got[0].v[m.id]; const b = got[got.length - 1].v[m.id]; const d = Math.round((b - a) * 100) / 100;\n` +
    `    const pctTxt = a > 0 ? " (" + (d > 0 ? "+" : "") + (Math.round(d / a * 1000) / 10) + "%)" : "";\n` +
    `    const better = d !== 0 && (m.lower ? d < 0 : d > 0);\n` +
    `    return h("td", { class: "num" }, h("span", { class: "pt-change" + (d === 0 ? "" : better ? " is-up" : " is-down") }, (d > 0 ? "+" : "") + d + pctTxt + (d === 0 ? "" : better ? " better" : " worse")));\n` +
    `  };\n` +
    `  const tbl = (rs, c) => h("div", tblWrap("Power tests by week" + (c ? ", " + cycleLabel(c) : "")), h("table", { class: "tlog", id: "pt-table" + (c ? "-c" + c.n : "") }, h("thead", null, h("tr", null, h("th", null, "Test"),\n` +
    `    rs.map((e) => h("th", { class: "num" }, "W" + e.week, ui.readOnly ? null : h("button", { type: "button", class: "icon-btn tiny", "aria-label": "Delete week " + e.week + " power tests", title: "Delete", onclick: () => { dropLogValues(e.id, MET.map((m) => m.id)); commit(); } }, "\\u2715"))), h("th", { class: "num" }, "Change"))),\n` +
    `    h("tbody", null, MET.map((m) => h("tr", { "data-metric": m.id }, h("td", null, m.label, m.how ? h("div", { class: "muted small" }, dashify(m.how)) : null), rs.map((e) => { const v = (e.v || {})[m.id]; return h("td", { class: "num" }, isNum(v) ? fmtV(m, v) : "-"); }), change(m))))));\n` +
    `  add(pl, tbl(rows, null));\n` +
    `  if (!rows.length) add(pl, h("p", { class: "muted", id: "pt-empty" }, "No power tests logged yet. Your first results are the baseline."));\n` +
    `  if (TENNIS_INFO && TENNIS_INFO.powerNote) add(pl, h("p", { class: "muted small" }, dashify(TENNIS_INFO.powerNote)));\n` +
    `  const why = whyLinks(["testing", "plyo_dose"], "power-log"); if (why) add(pl, h("p", null, why));\n` +
    `  return pl;\n` +
    `}\n` +
    `function renderTennisLog() {\n  const tm = sec("Tennis metrics", tennisWhenText(), "tennis-log");\n  const MET = tennisMetrics();`, 1],
  [`  const trows = state.logs.tennis.slice().sort((a, b) => a.week - b.week);`, `  const trows = state.logs.tennis.filter((e) => MET.some((m) => isNum((e.v || {})[m.id]))).sort((a, b) => a.week - b.week);`, 1],
  [`onclick: () => { state.logs.tennis = state.logs.tennis.filter((x) => x.id !== e.id); commit(); } }, "\\u2715"))))),\n    h("tbody", null, MET.map((m) => h("tr", { "data-metric": m.id }, h("td", null, m.label), h("td", null, dashify(m.target) || "-"),`,
    `onclick: () => { dropLogValues(e.id, MET.map((m) => m.id)); commit(); } }, "\\u2715"))))),\n    h("tbody", null, MET.map((m) => h("tr", { "data-metric": m.id }, h("td", null, m.label), h("td", null, dashify(m.target) || "-"),`, 1],
  [`      if (ex) ex.v = Object.assign({}, ex.v || {}, vals); else state.logs.tennis.push({ id: rid("t-"), week: n0, v: vals });\n      showFold("tlog", n0);`,
    `      if (ex) ex.v = Object.assign({}, ex.v || {}, vals); else state.logs.tennis.push({ id: rid("t-"), week: n0, v: vals });\n      showFold("tlog", n0);`, 1],

  /* ---------------------------------------------------------------- jogging, sprints and day options */
  /* The chooser's code (tools/options.js) and styles (tools/options.css) go in whole; the rest are the hooks. */
  ["window.__CB = {\n", here("options.js") + "\n\nwindow.__CB = {\n  dayOptionNow: dayOptionNow, recommendDay: recommendDay, chooseDayOption: chooseDayOption, qualOf: qualOf,\n", 1],
  [".t-sess { display: grid; gap: 10px; padding: 12px;", here("options.css") + "\n.t-sess { display: grid; gap: 10px; padding: 12px;", 1],
  ["  add(body, renderWeightRow(date, w));\n", "  add(body, renderWeightRow(date, w));\n  add(body, renderDayOptions(date));\n", 1],
  ["  add(sec, renderMealStrip(w, d));\n", "  add(sec, renderMealStrip(w, d));\n  add(sec, renderDayOptionPick(w, d));\n", 1],
  [R`add(tp, trow("t-z2", "Zone 2", mn.z2 + " min \u00b7 up to " + z2[1], mn.z2, z2[0], z2[1], mn.z2 > z2[1] ? "high" : "ok"));`,
    R`add(tp, trow("t-z2", "Easy jog (zone 2)", mn.z2 + " min \u00b7 goal " + z2[0] + "\u2013" + z2[1], mn.z2, z2[0], z2[1], mn.z2 > z2[1] ? "high" : mn.z2 < z2[0] ? (mn.z2 ? "low" : "none") : "ok"));`, 1],
  /* Choosing a day's option gives the week its own layout, so this note now often names several weeks: the
     baseline's wording only fits one. */
  [`(forks.length > 1 ? " have" : " has") + " its own layout and stays as is."`,
    `(forks.length > 1 ? " have their own layouts and stay as they are." : " has its own layout and stays as is.")`, 1],

  /* ---------------------------------------------------------------- findings of the simulated-use test */
  /* A browser that refuses site data. The baseline said "Saved" until the first entry failed and then blamed a
     full phone; the page now says at once that nothing is kept, and why. */
  [`function lsSet(k, v) { try { if (window.localStorage) window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }`,
    `function lsSet(k, v) { try { if (!window.localStorage) return false; window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }\n` +
    `/* A browser set to refuse site data: nothing written here survives, and the page says so. */\n` +
    `const LS_BLOCKED = (() => { try { const s = window.localStorage; if (!s) return true; s.getItem("probe"); return false; } catch (e) { return true; } })();`, 1],
  [R`    return P.localOk !== false && DL.localOk !== false ? { k: "local", t: "Saved on this " + where + " only" } : { k: "error", t: "Not saved: this " + where + "\u2019s storage is full" };`,
    R`    if (LS_BLOCKED) return { k: "error", t: "Not saved: this browser is blocking storage" };` + "\n" +
    R`    return P.localOk !== false && DL.localOk !== false ? { k: "local", t: "Saved on this " + where + " only" } : { k: "error", t: "Not saved: this " + where + "\u2019s storage is full" };`, 1],
  ["  sbPersist();\n  sbRegister();\n  sbInstallHint();\n",
    "  sbPersist();\n  sbRegister();\n  sbInstallHint();\n" +
    `  if (LS_BLOCKED) showBanner("This browser is blocking storage for this site, so nothing you log here will be kept. Allow cookies and website data for this site, then reload.", "warn", "blocked");\n`, 1],

  /* A clock that reads earlier than the saved data (set back, or corrected, between two openings). Edit times
     started again from the clock on every opening, so an entry made then was older than the value it replaced:
     the merge with the saved copy undid it, and Today was redrawn under the user's finger. The newest edit time
     read from storage is now the floor for the next one. */
  [`function nextStamp() { const t = Math.max(Date.now(), DL.lastStamp + 1); DL.lastStamp = t; return t; }`,
    `function nextStamp() { const t = Math.max(Date.now(), DL.lastStamp + 1); DL.lastStamp = t; return t; }\n` +
    `/* An edit time read from storage, a backup or another tab: the next edit made here must come out newer, even\n` +
    `   when this phone's clock now reads earlier. A time more than a year ahead is taken as damage and ignored. */\n` +
    `function stampSeen(t) { if (isNum(t) && t > DL.lastStamp && t < Date.now() + 366 * 864e5) DL.lastStamp = t; }`, 1],
  [`  try { const o = JSON.parse(lsGet(LS_DAY + date) || "null"); return isObj(o) ? cleanDayDoc(o, date) : null; } catch (e) { return null; }`,
    `  try {\n` +
    `    const o = JSON.parse(lsGet(LS_DAY + date) || "null"); const d = isObj(o) ? cleanDayDoc(o, date) : null;\n` +
    `    if (d) { stampSeen(d.updatedAt); if (isObj(d.ts)) Object.keys(d.ts).forEach((k) => stampSeen(d.ts[k])); }\n` +
    `    return d;\n` +
    `  } catch (e) { return null; }`, 1],
  [`  Object.keys(t).slice(0, 5000).forEach((k) => { if (TS_KEY_RE.test(k) && numIn(t[k], 0, 1e14)) out[k] = t[k]; });`,
    `  Object.keys(t).slice(0, 5000).forEach((k) => { if (TS_KEY_RE.test(k) && numIn(t[k], 0, 1e14)) { out[k] = t[k]; stampSeen(t[k]); } });`, 1],

  /* The header's name is set in a condensed web font. When that font cannot load, an iPhone fell back to a wide
     one and the name was cut short ("COURT & SPR..."); a condensed font the iPhone already has now comes first. */
  [`--font-display: "Big Shoulders Display", "Oswald", "Roboto Condensed", "Arial Narrow", Impact, sans-serif;`,
    `--font-display: "Big Shoulders Display", "Oswald", "Roboto Condensed", "Avenir Next Condensed", "Arial Narrow", Impact, sans-serif;`, 1],

  /* Safari on an iPhone, before the app is on the Home Screen: say why to install first (Safari can delete a
     website's stored data after seven days of Safari use without a visit; WebKit, 2020), once more for anyone
     who saw the baseline's shorter hint, and keep the reason in More for as long as it applies. */
  [`  if (!sbIOS() || sbInstalled() || sbInfo().hintDone) return;\n  sbPut({ hintDone: true });`,
    `  if (!sbIOS() || sbInstalled() || sbInfo().hint2Done) return;\n  sbPut({ hint2Done: true });`, 1],
  [R`  showBanner("To install: tap Share, then Add to Home Screen. The Home Screen app keeps its own copy of your plan and logs, apart from Safari\u2019s.", "info", "install");`,
    R`  showBanner("Add this app to the Home Screen before you log: tap Share, then Add to Home Screen. Safari can clear a website\u2019s saved data after seven days without a visit, and the Home Screen app keeps its own copy of your plan and logs.", "info", "install");`, 1],
  [R`p.textContent = "Your plan and logs live in this phone\u2019s browser storage, nowhere else. Use Save backup to keep a copy or to move them to another phone.";`,
    R`p.textContent = "Your plan and logs live in this phone\u2019s browser storage, nowhere else. Use Save backup to keep a copy or to move them to another phone." + (sbIOS() && !sbInstalled() ? " You are using the app in Safari, which can clear a website\u2019s saved data after seven days without a visit. Add the app to the Home Screen (Share, then Add to Home Screen) and log there. A backup saved here can be imported there." : "");`, 1],

  /* ---------------------------------------------------------------- a calmer interface */
  /* Today: the exercises waiting their turn fold to one line each (tools/polish.js), like the finished ones
     already do; the one that holds the next set stays open. */
  ["function cardSig(date, E, rows, skipped) {\n", here("polish.js") + "\nfunction cardSig(date, E, rows, skipped) {\n", 1],
  [`  return [skipped ? 1 : 0, exComplete(rows) ? 1 : 0, TODAY_OPEN[openKey("txb-" + E.dom)] === true ? 1 : 0, f, a].join(",");`,
    `  const c = !skipped && exComplete(rows);\n` +
    `  return [skipped ? 1 : 0, exComplete(rows) ? 1 : 0, TODAY_OPEN[openKey("txb-" + E.dom)] === true ? 1 : 0, f, a, cardWaits(date, E, skipped, c) ? 1 : 0, TODAY_OPEN[openKey("txw-" + E.dom)] === true ? 1 : 0].join(",");`, 1],
  [`  const folded = complete && TODAY_OPEN[openKey("txb-" + E.dom)] !== true;`,
    `  const waits = cardWaits(date, E, skipped, complete);\n  const folded = cardFolded(date, E, complete, waits);`, 2],
  [`(complete ? " is-complete" : "") + (folded ? " is-folded" : "")`, `(complete ? " is-complete" : "") + (waits ? " is-waiting" : "") + (folded ? " is-folded" : "")`, 1],
  [`    : h("h4", { class: "t-ex-name" }, E.name);\n  const menu = canLog()`,
    `    : waits\n` +
    `    ? h("h4", { class: "t-ex-h" }, h("button", { type: "button", class: "t-ex-sum", id: "txs-" + E.dom, "aria-expanded": folded ? "false" : "true", "aria-controls": "txb-" + E.dom, onclick: () => toggleCard(date, E) },\n` +
    `      h("span", { class: "t-ex-name" }, E.name), folded ? h("span", { class: "t-ex-res t-ex-todo" }, h("span", { class: "sr-only" }, ", to do: "), exWaitLine(rows, E)) : null))\n` +
    `    : h("h4", { class: "t-ex-name" }, E.name);\n  const menu = canLog()`, 1],
  /* A waiting card folded shows its line only: the e1RM line belongs to a finished lift. */
  [`    add(card, e1);\n  }\n  return card;`, `    if (complete) add(card, e1);\n  }\n  return card;`, 1],
  [`  const k = openKey("txb-" + E.dom);\n  const body = $("#txb-" + E.dom);`,
    `  const k = openKey((exComplete(rowsFor(date, E)) ? "txb-" : "txw-") + E.dom);\n  const body = $("#txb-" + E.dom);`, 1],
  /* A swap made in a card the user opened leaves the new exercise's card open too. */
  [`  renderToday();\n  const card = $("#tx-" + domKey(logKey(date, (itemIndex(date)[uid] || {}).r || E.r)));`,
    `  if (TODAY_OPEN[openKey("txw-" + E.dom)] === true) TODAY_OPEN[openKey("txw-" + domKey(logKey(date, (itemIndex(date)[uid] || {}).r || E.r)))] = true;\n` +
    `  renderToday();\n  const card = $("#tx-" + domKey(logKey(date, (itemIndex(date)[uid] || {}).r || E.r)));`, 1],
  /* The look (tools/polish.css) goes last in the stylesheet, so it wins over the baseline's rules. */
  [".sw-prev-top .btn, .sw-nowrow .btn { min-height: 44px; }\n}\n</style>", ".sw-prev-top .btn, .sw-nowrow .btn { min-height: 44px; }\n}\n" + here("polish.css") + "\n</style>", 1],
  /* One reading font: numbers and prescriptions are set in it with even-width numerals instead of a monospace,
     which also leaves one font family fewer to download. */
  [`--font-mono: "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;`, `--font-mono: var(--font-ui);`, 1],
  [`&family=Big+Shoulders+Display:wght@700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap`, `&family=Big+Shoulders+Display:wght@700;800&display=swap`, 1],
  [`"700 1em 'Big Shoulders Display'", "800 1em 'Big Shoulders Display'", "400 1em 'IBM Plex Mono'", "500 1em 'IBM Plex Mono'", "600 1em 'IBM Plex Mono'"];`,
    `"700 1em 'Big Shoulders Display'", "800 1em 'Big Shoulders Display'"];`, 1],
];

/* Regular-expression replacements: [regex, replacement, count]. */
export const RE_PATCHES = [
  /* The baseline's migration of its own 12-week version has nothing to do here. */
  [/\/\* A week 12 given its own layout in the 12-week app[\s\S]*?\nfunction migrateFork12\(st\) \{[\s\S]*?\n\}\n/,
    "/* Court & Spring has no earlier version whose saved weeks need bringing up to date. */\nfunction migrateFork12(st) { return false; }\n", 1]
];
