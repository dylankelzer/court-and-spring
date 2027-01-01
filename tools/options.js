/* ================================================================ day options (Court & Spring) */
/* SPEC.dayOptions gives each weekday its planned session (first) and two or three alternatives; SPEC.priorities
   ranks the kinds of work. Choosing an option swaps that day's main session in the week's own layout, so the
   Week view, Today, the counters, the logs and the exports all follow. The option a day shows is read back from
   the session ids in its layout: nothing else is stored. */
const DAY_OPTS = isObj(SPEC.dayOptions) ? SPEC.dayOptions : {};
const PRIOS = Array.isArray(SPEC.priorities) ? SPEC.priorities : [];
const OPT_SIDS = dict();
DAYS.forEach((d) => { const m = dict(); (DAY_OPTS[d] || []).forEach((o) => (o.sessions || []).forEach((s) => { m[s.id] = true; })); OPT_SIDS[d] = m; });
const optIds = (o) => (o.sessions || []).map((s) => s.id).sort().join("|");

/* The option a day shows now: the one whose sessions are exactly the day's option sessions. Null in the test and
   transition weeks and on a day whose main session was replaced by hand: those days offer no options. */
function dayOptionNow(w, d) {
  const opts = DAY_OPTS[d];
  if (!opts || !opts.length || !w || isSpecial(w)) return null;
  const man = OPT_SIDS[d];
  const have = ((layoutFor(w) || {})[d] || []).filter((s) => man[s.id]).map((s) => s.id).sort().join("|");
  if (!have) return null;
  return opts.find((o) => optIds(o) === have) || null;
}
/* An option's sessions. A session the shared plan also holds (the planned one) comes from the plan as it stands,
   so changes made for all weeks carry over. */
function optionSessions(d, opt) {
  const base = (state.templateLayout || SPEC.layouts.default)[d] || [];
  return (opt.sessions || []).map((s) => clone(base.find((x) => x.id === s.id) || s));
}
function optionInfo(w, d, opt) {
  return optionSessions(d, opt).map((s) => ({ s: s, rs: (s.items || []).map((it) => resolveItem(it, w)), view: sessView(s, w) }));
}
function optionMinutes(xs) {
  let m = 0;
  xs.forEach((x) => { if (TRAINING_TYPES[x.view.type] && !sessOff(x.rs) && isNum(x.s.durationMin)) m += x.s.durationMin; });
  return m;
}

/* What a set of sessions delivers, by kind of work (the ids of SPEC.priorities), each 0, 0.5 or 1; "legs" marks
   lower-body gym work for the back-to-back rule. counts(x, r) limits it to the items that were logged. */
function qualOf(xs, counts) {
  const q = { match: 0, squat: 0, jumps: 0, sprint: 0, upper: 0, gym: 0, jog: 0, rest: 0, legs: 0 };
  let jumpN = 0; let upperN = 0; let gymN = 0; let z2 = 0;
  (xs || []).forEach((x) => {
    if (sessOff(x.rs)) return;
    x.rs.forEach((r) => {
      if (r.notThisWeek || r.optional) return;
      if (counts && !counts(x, r)) return;
      const ex = r.ex || {};
      if (r.kind === "tennis" || ex.type === "tennis") { q.match = Math.max(q.match, MATCH_EX[r.exId] || /^tennis_/.test(r.rxKey || "") ? 1 : 0.5); return; }
      if (r.countAs === "z2" && isNum(r.minutes)) { z2 += r.minutes; return; }
      if (!isLiftLike(r)) return;
      if (!r.lines.some((ln) => isNum(ln.sets) && ln.sets > 0)) return;
      if (ex.power && ex.power.power_sprint) { q.sprint = 1; return; }
      if (ex.contacts) { jumpN++; return; }
      if (Object.keys(ex.power || {}).length) return;
      if (r.kind === "main") { q.legs = 1; if (r.rxKey !== "squat_thu") q.squat = 1; return; }
      gymN++;
      const m = ex.muscles || {};
      if (m.chest === 1 || m.lats === 1 || m.upper_back === 1 || m.front_delts === 1) upperN++;
      if (isLegWork(ex)) q.legs = 1;
    });
  });
  q.jumps = jumpN >= 2 ? 1 : jumpN ? 0.5 : 0;
  q.upper = upperN >= 3 ? 1 : 0;
  q.gym = gymN >= 6 ? 1 : gymN >= 3 ? 0.5 : 0;
  q.jog = z2 >= 15 ? 1 : 0;
  q.rest = (q.match || q.squat || q.jumps || q.sprint || q.upper || q.gym) ? 0 : q.jog ? 0.5 : 1;
  return q;
}
/* Whether an item of a past day was logged: its sets, its tick, or its session marked done. */
function optLogged(date, x, r) {
  const ty = x.view.type;
  if (r.kind === "tennis" || (r.ex && r.ex.type === "tennis")) return !!(sessRec(date, "tennis") || {}).done;
  if (ty === "lift" || ty === "test") {
    const st = itemLogState(date, r, ty);
    if (st === "skip") return false;
    return st === "done" || st === "some" || !!(sessRec(date, "lift") || {}).done;
  }
  if (ty === "z2" || ty === "hiit") return !!(sessRec(date, "cardio") || {}).done || itemLogState(date, r, ty) === "done";
  return itemLogState(date, r, ty) === "done";
}
const optTrained = (doc) => !!(doc && (doc.sets || doc.lift || doc.tennis || doc.cardio || doc.warmups));
/* Training was logged at some point in the two weeks before the device's date. Without that the app cannot tell
   a missed session from an unlogged one, and takes the plan as done. */
function optLogging(real) {
  for (let i = 1; i <= 14; i++) if (optTrained(dayDoc(addDays(real, -i)))) return true;
  return false;
}
/* The first day of the program with training logged, or null. Earlier days cannot have been logged (the app was
   not in use yet), so they are taken as done as planned. */
function optFirstLog(real) {
  let first = null;
  Object.keys(DL.docs).forEach((dt) => { if (dt >= PROGRAM_START && dt < real && (!first || dt < first) && optTrained(DL.docs[dt])) first = dt; });
  return first;
}
let OPT_STD = null;
function optStdQual() {
  if (!OPT_STD) {
    OPT_STD = {};
    DAYS.forEach((d) => { OPT_STD[d] = qualOf((SPEC.layouts.default[d] || []).map((s) => ({ s: s, rs: (s.items || []).map((it) => resolveItem(it, 1)), view: sessView(s, 1) }))); });
  }
  return OPT_STD;
}
/* What one earlier day delivered: what was logged, or what the day holds for a day still to come, a day before the
   program (the standard week), a day before the first logged one, or a stretch with nothing logged at all. */
function qualOn(date, ctx) {
  if (date < PROGRAM_START) return optStdQual()[dayOfDate(date)];
  if (date > PROGRAM_END) return qualOf([]);
  const xs = dayInfo(date).sessions || [];
  if (date >= ctx.real || !ctx.logging || !ctx.first || date < ctx.first) return qualOf(xs);
  return qualOf(xs, (x, r) => optLogged(date, x, r));
}
/* What the plan itself scheduled on a date, whatever option the day shows now: the week's layout as written (a
   taper, test or transition week has its own) or the shared plan. */
function planQual(date) {
  if (date < PROGRAM_START) return optStdQual()[dayOfDate(date)];
  if (date > PROGRAM_END) return qualOf([]);
  const w = weekOfDate(date); const d = dayOfDate(date);
  const lay = (isSpecial(w) ? SPEC.layouts[wkKey(w)] : (state.templateLayout || SPEC.layouts.default)) || {};
  return qualOf((lay[d] || []).map((s) => ({ s: s, rs: (s.items || []).map((it) => resolveItem(it, w)), view: sessView(s, w) })));
}
/* Two or more low ratings at the latest weekly check-in in the week before. */
function optLowCheckin(date) {
  for (let i = 1; i <= 7; i++) { const doc = dayDoc(addDays(date, -i)); if (doc && isObj(doc.checkin)) return lowCount(doc.checkin) >= 2; }
  return false;
}
/* A bonus of up to 2 for an alternative chosen on this weekday in at least two of the last four weeks. */
function optHabit(date, d, real) {
  const cnt = {}; const out = {};
  for (let k = 1; k <= 4; k++) {
    const dt = addDays(date, -7 * k);
    if (dt < PROGRAM_START || dt >= real) continue;
    const o = dayOptionNow(weekOfDate(dt), d);
    if (o && o !== DAY_OPTS[d][0]) cnt[o.id] = (cnt[o.id] || 0) + 1;
  }
  Object.keys(cnt).forEach((id) => { if (cnt[id] >= 2) out[id] = cnt[id] / 2; });
  return out;
}
function optList(names) { return names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1]; }

/* The options of one date with the recommended one. Each kind of work has a weight. What the plan scheduled for
   the six days before and for this day, less what those six days supplied, is "due" (so a taper or transition
   week leaves no debt), and an option scores the weight of the due work it supplies. The planned session wins
   ties. Not recommended: leg work the day after leg work, a make-up session whose work is not due, a stand-in
   for a match while a match is due, and a make-up or added session after a low check-in. Null when the day
   offers no options. */
function recommendDay(date) {
  const w = weekOfDate(date);
  if (!w || movedMeetOn(date) || meetMovedFrom(date)) return null;
  const d = dayOfDate(date);
  const cur = dayOptionNow(w, d);
  if (!cur) return null;
  const opts = DAY_OPTS[d];
  const real = todayISO();
  const ctx = { real: real, logging: optLogging(real), first: optFirstLog(real) };
  const done = {}; const plan = {}; PRIOS.forEach((p) => { done[p.id] = 0; plan[p.id] = 0; });
  let prev = null;
  for (let i = 6; i >= 1; i--) {
    const dt = addDays(date, -i);
    const q = qualOn(dt, ctx); const pq = planQual(dt);
    PRIOS.forEach((p) => { done[p.id] += q[p.id] || 0; plan[p.id] += pq[p.id] || 0; });
    if (i === 1) prev = q;
  }
  const today = planQual(date);
  const need = {}; PRIOS.forEach((p) => { need[p.id] = Math.max(0, Math.min(p.perWeek, plan[p.id] + (today[p.id] || 0)) - done[p.id]); });
  if (prev && prev.sprint) need.sprint = 0;
  const low = optLowCheckin(date);
  const habit = optHabit(date, d, real);
  const part = (p, q) => p.weight * Math.min(need[p.id], q[p.id] || 0);
  let stdMatch = 0;
  const rows = opts.map((o, i) => {
    const xs = optionInfo(w, d, o);
    const q = qualOf(xs);
    if (i === 0) stdMatch = q.match;
    let value = 0; const covers = [];
    PRIOS.forEach((p) => { const v = part(p, q); if (v > 0) { value += v; covers.push(p); } });
    let blocked = "";
    if (q.legs && prev && prev.legs) blocked = "Not recommended: leg work the day after leg work.";
    else if (Array.isArray(o.due) && !o.due.some((k) => need[k] >= 0.5)) blocked = "Not needed now: the work it makes up is not due.";
    else if (Array.isArray(o.due) && low) blocked = "Not recommended this week: your last check-in called for a lighter week.";
    else if (i > 0 && stdMatch >= 1 && q.match < 1 && need.match >= 0.5) blocked = "For a day when the match cannot be played.";
    const plain = value + (i === 0 ? 1 : 0);
    const extra = (low && o.light ? 4 : 0) + (habit[o.id] || 0);
    return { opt: o, q: q, covers: covers, blocked: blocked, plain: plain, score: blocked ? -1 : plain + extra, minutes: optionMinutes(xs), habit: habit[o.id] || 0 };
  });
  let best = rows[0];
  rows.forEach((x) => { if (x.score > best.score) best = x; });
  const std = rows[0];
  let why;
  if (best === std) {
    why = std.blocked ? "Every option has a caution today, so the planned session stays the pick. " + std.blocked
      : "This is the plan as written" + (std.covers.length ? ". It covers what is due now: " + optList(std.covers.map((p) => p.label)) + "." : ".");
  } else if (std.blocked) {
    why = "The planned session has a caution today (" + std.blocked.replace(/^Not recommended: /, "").replace(/\.$/, "") + "), and this option avoids it.";
  } else if (best.plain > std.plain) {
    const gain = best.covers.filter((p) => part(p, best.q) > part(p, std.q));
    why = "The planned session would not cover what is due now: " + optList(gain.map((p) => p.label)) + ".";
  } else if (best.habit && best.plain + best.habit > std.plain) {
    why = "Nothing more important is due, and this is what you usually choose on " + DAY_LONG[d] + "s.";
  } else {
    why = "Two or more ratings were low at your last weekly check-in, so a shorter option is recommended.";
  }
  if (!ctx.logging && real >= PROGRAM_START) why += " Nothing was logged in the last two weeks, so this takes the plan as done.";
  return { date: date, week: w, day: d, cur: cur, rows: rows, best: best, why: why, need: need, done: done, logging: ctx.logging, low: low };
}

/* Put an option on a date: the week gets its own layout (if it had none) and the day's option sessions are
   replaced. Other sessions of the day stay where they are, and anything already logged stays in the day's log. */
function chooseDayOption(date, optId) {
  if (ui.readOnly) return false;
  const w = weekOfDate(date); if (!w) return false;
  const d = dayOfDate(date);
  const cur = dayOptionNow(w, d);
  const opt = (DAY_OPTS[d] || []).find((o) => o.id === optId);
  if (!cur || !opt || cur.id === opt.id) return false;
  snapshotForUndo("chose " + opt.label);
  if (!hasOwnLayout(w)) forkWeek(w);
  const lay = state.weekLayouts[wkKey(w)];
  const man = OPT_SIDS[d];
  const list = lay[d] || [];
  let at = list.findIndex((s) => man[s.id]);
  const rest = list.filter((s) => !man[s.id]);
  if (at < 0 || at > rest.length) at = 0;
  const fresh = optionSessions(d, opt);
  /* An item id the rest of the week already holds (an exercise moved by hand) gets a new one. */
  const taken = dict();
  DAYS.forEach((dd) => (dd === d ? rest : lay[dd] || []).forEach((s) => (s.items || []).forEach((it) => { taken[it.uid] = true; })));
  fresh.forEach((s) => (s.items || []).forEach((it) => { if (taken[it.uid]) it.uid = rid("u-"); taken[it.uid] = true; }));
  rest.splice.apply(rest, [at, 0].concat(fresh));
  lay[d] = rest;
  commit();
  toast(DAY_LONG[d] + " " + fmtMD(date) + " is now: " + opt.label + ".", true);
  return true;
}

/* Today: the day's options above its sessions, folded when the day already shows the recommended one. */
function renderDayOptions(date) {
  const R = recommendDay(date);
  if (!R) return null;
  const d = R.day;
  const onRec = R.best.opt.id === R.cur.id;
  const box = h("details", { class: "t-opts" + (onRec ? "" : " is-off"), id: "t-opts" });
  box.open = !onRec;
  add(box, h("summary", { id: "t-opts-sum" },
    h("span", { class: "to-k" }, DAY_LONG[d] + "\u2019s options"),
    h("span", { class: "to-cur", id: "t-opts-cur" }, R.cur.label),
    h("span", { class: "tag " + (onRec ? "rec" : "alt"), id: "t-opts-tag" }, onRec ? "Recommended" : "Another option is recommended"),
    h("span", { class: "to-more" }, (R.rows.length - 1) + " more", h("span", { class: "sr-only" }, R.rows.length === 2 ? " option" : " options"))));
  add(box, h("p", { class: "to-why", id: "t-opts-why" }, h("b", null, "Recommended: " + R.best.opt.label + ". "), R.why));
  const list = h("div", { class: "to-list", id: "t-opts-list", role: "group", "aria-label": "Options for " + DAY_LONG[d] });
  R.rows.forEach((x) => {
    const on = x.opt.id === R.cur.id; const rec = x === R.best;
    const b = h("button", { type: "button", class: "to-opt" + (on ? " is-on" : ""), id: "opt-" + x.opt.id, "data-opt": x.opt.id, "data-rec": rec ? "1" : "0", "aria-pressed": on ? "true" : "false", onclick: () => { if (!on) chooseDayOption(date, x.opt.id); } },
      h("span", { class: "to-h" }, h("b", null, x.opt.label), rec ? h("span", { class: "tag rec" }, "Recommended") : null, on ? h("span", { class: "tag" }, "Chosen") : null),
      h("span", { class: "to-sub" }, [x.minutes ? fmtMin(x.minutes) : "", x.opt.blurb].filter(Boolean).join(" \u00b7 ")),
      x.blocked && !on ? h("span", { class: "to-sub to-no" }, x.blocked) : null);
    if (ui.readOnly) b.disabled = true;
    add(list, b);
  });
  add(box, list);
  add(box, h("p", { class: "to-foot" }, "Choosing an option changes this day only; Undo puts the planned session back. ", whyLinks(["options"], "options")));
  return box;
}
/* Week view: the same choice as a compact menu under the day's name. */
function renderDayOptionPick(w, d) {
  const date = dayISO(w, d);
  const R = recommendDay(date);
  if (!R) return null;
  const sel = h("select", { id: "dopt-" + d, "aria-label": "Session option for " + DAY_LONG[d] });
  R.rows.forEach((x) => {
    const o = h("option", { value: x.opt.id }, (x === R.best ? "\u2605 " : "") + x.opt.label + (x === R.best ? " (recommended)" : ""));
    if (x.opt.id === R.cur.id) o.selected = true;
    add(sel, o);
  });
  if (ui.readOnly) sel.disabled = true;
  sel.addEventListener("change", () => { if (!chooseDayOption(date, sel.value)) sel.value = R.cur.id; });
  return h("label", { class: "day-opt", id: "dopt-l-" + d, for: "dopt-" + d }, h("span", null, "Option"), sel);
}
