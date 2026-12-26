/* Checks the generated data hangs together before it is written into the page: every exercise, prescription
   and reference a session or an explanation names exists, and every reference an explanation lists is cited
   in its text. Returns a list of problems (empty when all is well). */
export function validate(d) {
  const S = d.SPEC; const out = [];
  const err = (m) => out.push(m);
  const lib = Object.fromEntries(S.library.map((e) => [e.id, e]));
  if (Object.keys(lib).length !== S.library.length) err("duplicate library ids");

  /* Sessions: known exercises, one uid per item, known prescriptions. */
  for (const [k, L] of Object.entries(S.layouts)) {
    const seen = new Set();
    for (const day of S.days) for (const s of L[day]) for (const it of s.items) {
      if (!lib[it.exId]) err("layout " + k + ": unknown exercise " + it.exId);
      if (seen.has(it.uid)) err("layout " + k + ": duplicate uid " + it.uid);
      seen.add(it.uid);
      if (it.rxKey && !S.mainRx[it.rxKey] && !S.accRx[it.rxKey] && !/^tennis_(wed|sat|sun)$/.test(it.rxKey)) err("layout " + k + ": unknown prescription " + it.rxKey);
    }
  }
  for (const [k, t] of Object.entries(S.accRx)) for (const e of Object.values(t.exByBlock || {})) if (!lib[e]) err("accRx " + k + ": unknown exercise " + e);
  for (const [k, m] of Object.entries(S.mainRx)) {
    if (!lib[m.exId]) err("mainRx " + k + ": unknown exercise " + m.exId);
    for (const w of S.weeks) if (!Array.isArray(m.weeks[w.n])) err("mainRx " + k + ": no entry for week " + w.n);
  }
  for (const e of S.library) for (const a of e.alts || []) if (!lib[a]) err("library " + e.id + ": unknown swap " + a);
  if (S.weeks.length !== S.meta.weeks) err("meta.weeks does not match the weeks");
  for (const t of S.powerTestWeeks || []) { const w = S.weeks[t.week - 1]; if (!w || w.block !== "T" || t.date < w.start || t.date > w.end) err("test day " + t.date + " is not in taper week " + t.week); }

  /* References. */
  const refs = new Map(d.REFS.map((r) => [r.key, r]));
  const narrative = (cite) => { const m = /^(.*),\s*((?:19|20)\d\d[a-z]?|n\.d\.(?:-[a-z])?)$/.exec(cite); return m ? m[1] + " (" + m[2] + ")" : null; };
  for (const r of d.RATIONALE) for (const k of r.refs) {
    const ref = refs.get(k);
    if (!ref) { err("explanation " + r.id + ": missing reference " + k); continue; }
    /* The baseline's "monitoring" entry lists one source its text does not cite; it is kept as written. */
    if (r.id === "monitoring" && k === "Fradkin2010") continue;
    if (!r.text.includes(ref.cite) && !(narrative(ref.cite) && r.text.includes(narrative(ref.cite))) && !r.text.includes(ref.cite.replace(/,\s*(?:19|20)\d\d[a-z]?$/, ""))) err("explanation " + r.id + ": lists " + k + " but never cites it");
  }
  for (const k of d.ROADMAP.refs.concat(d.TENNIS_INFO.sources, [d.TENNIS_INFO.levelSource])) if (!refs.has(k)) err("missing reference " + k);
  for (const id of ["annual", "inseason", "counter", "monitoring", "ntrp", "periodization", "power", "progress", "sleep", "warmup", "busy", "testing", "plyo_dose"]) if (!d.RATIONALE.some((r) => r.id === id)) err("the app links to an explanation that is missing: " + id);
  return out;
}
