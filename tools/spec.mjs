/* Court & Spring: the program data (SPEC), built from the Court & Barbell SPEC.
   The plan year is the baseline's weeks 13-52 (Mon Dec 28, 2026 - Sun Oct 3, 2027), renumbered 1-40, in three
   cycles. The week is three gym sessions (Mon, Tue, Thu) and three matches (Wed, Sat, Sun). The back squat is
   the only barbell lift; everything else is machines, cables, jumps and medicine-ball throws. */

const clone = (v) => JSON.parse(JSON.stringify(v));

/* ------------------------------------------------------------------ library */
const DROP = new Set([
  "bench", "deadlift", "test_squat", "test_bench", "test_deadlift",
  "bss", "walking_lunge", "step_up",
  "rdl", "sldl", "deficit_dl", "block_pull", "good_morning", "hip_thrust",
  "speed_bench", "cgb", "pause_bench2", "larsen", "spoto", "incline_bb", "db_bench", "incline_db", "dips",
  "ohp", "db_ohp", "landmine_press", "jm_press",
  "wpu", "chinup", "cs_row", "bb_row", "db_row", "meadows_row", "shrug",
  "lateral_db", "bb_curl", "incline_curl", "hammer_curl", "skullcrusher",
  "wrist_curl", "rev_wrist_curl", "pron_sup", "farmer", "plate_pinch",
  "suitcase_carry", "landmine_rot", "rst_turf"
]);

const lift = (id, name, cat, muscles, equipment, cue, alts, rx, extra) => Object.assign({
  id, name, cat, type: "lift", muscles, power: {}, equipment, cue, alts: alts || [], defaultRx: rx, location: "WCS"
}, extra || {});
const jump = (id, name, group, equipment, cue, rx, extra) => Object.assign({
  id, name, cat: "Power (tennis)", type: "lift", muscles: {}, power: { [group]: 1 }, equipment, cue, alts: [],
  defaultRx: Object.assign({ rpe: "-" }, rx), location: "WCS"
}, extra || {});
const sprint = (id, name, equipment, cue, rx, alts) => ({
  id, name, cat: "Power (tennis)", type: "lift", muscles: {}, power: { power_sprint: 1 }, equipment, cue, alts: alts || [],
  defaultRx: Object.assign({ rpe: "-" }, rx), location: "WCS turf, a court or a track"
});
const easy = (id, name, minutes, cue) => ({
  id, name, cat: "Conditioning", type: "z2", muscles: {}, power: {}, equipment: "Treadmill, track or a flat path; running shoes", cue,
  alts: ["z2_walk", "z2_bike", "z2_row"], defaultRx: {}, location: "WCS or outdoors", minutes
});
const ptest = (id, name, minutes, equipment, cue, location) => ({
  id, name, cat: "Power tests", type: "ptest", muscles: {}, power: {}, equipment, cue, alts: [], defaultRx: {},
  location: location || "WCS", minutes
});

const NEW_LIB = [
  lift("speed_squat", "Speed squat (fast up)", "Squat & knee", { quads: 1, glutes: 1, adductors: 0.5, lower_back: 0.5 }, "Barbell, rack",
    "The same squat with a lighter bar: lower under control, then stand up as fast as you can on every rep. End the set when the bar slows down. Two quick ramp-up sets; safety arms set.",
    ["pause_squat", "tempo_squat"], { sets: 5, reps: "2", rpe: "5", rest: "60-90 s" }, { submax: true }),
  lift("leg_press_sl", "Single-leg leg press", "Squat & knee", { quads: 1, glutes: 0.5, adductors: 0.5 }, "Leg press",
    "One foot mid-platform. Lower until the hip is about to tuck, then press without locking the knee. Start with about a third of your two-leg weight; weaker leg first, and match its reps on the other side.",
    ["leg_press", "hack_squat"], { sets: 3, reps: "8-10/leg", rpe: "8", rest: "90 s" }),
  lift("hip_thrust_machine", "Hip thrust machine", "Hinge & hamstrings", { glutes: 1, hamstrings: 0.5 }, "Hip thrust or glute drive machine",
    "Pad or belt over the hip crease, upper back on the pad. Drive up until the hips are level, chin tucked, and pause 1 s. No machine free? Use the 45° back extension.",
    ["back_ext"], { sets: 3, reps: "8-12", rpe: "8", rest: "2 min" }),
  lift("machine_chest_press", "Machine chest press", "Press", { chest: 1, front_delts: 0.5, triceps: 0.5 }, "Machine",
    "Set the seat so the handles line up with mid-chest; shoulder blades back against the pad. Press without slamming into lockout and return in 2 s.",
    ["pec_deck", "cable_fly", "pushup"], { sets: 3, reps: "8-12", rpe: "8", rest: "2 min" }),
  lift("machine_shoulder_press", "Machine shoulder press", "Press", { front_delts: 1, side_delts: 0.5, triceps: 0.5 }, "Machine",
    "Handles start at about chin height, elbows slightly in front of the body. Press up without shrugging and lower in 2 s. Stop the set early if the serving shoulder pinches.",
    ["lateral_cable"], { sets: 2, reps: "10-12", rpe: "8", rest: "90 s" }),
  lift("machine_row", "Machine row (chest supported)", "Pull", { upper_back: 1, lats: 0.5, biceps: 0.5, rear_delts: 0.5 }, "Machine",
    "Chest on the pad. Pull the elbows back past the torso, pause 1 s, and let the shoulder blades spread on the way out.",
    ["cable_row"], { sets: 2, reps: "10-12", rpe: "8", rest: "90 s" }),
  lift("cable_wrist_ext", "Cable wrist extension", "Arms & forearms", { forearms: 1 }, "Low cable, single handle",
    "Forearm on a bench or your thigh, palm down. Lift the knuckles, then lower in 3-4 s. Elbow-health work for the hitting arm: mild effort only, never into sharp pain.",
    ["tyler_twist"], { sets: 2, reps: "12-15", rpe: "7", rest: "45-60 s" }),

  jump("snap_down", "Snap-down (landing drill)", "power_lower", "Floor",
    "Stand tall on your toes with arms overhead, then drop fast into a quarter squat and freeze: whole foot down, knees over toes, hips back, chest up. Hold 2 s. This is the landing every jump in the plan ends in.",
    { sets: 3, reps: "5", rest: "45-60 s" }, { contacts: 1 }),
  jump("squat_jump", "Squat jump (2-s pause)", "power_lower", "Floor",
    "Sit to a quarter squat and hold 2 s, then jump as high as you can with no dip first. Land softly, reset and repeat.",
    { sets: 3, reps: "4", rest: "60-90 s" }, { contacts: 1 }),
  jump("drop_jump", "Drop jump (low box)", "power_lower", "12-in box",
    "Step off a 12-in box, land on both feet and jump straight up at once: the shortest ground contact you can manage, with stiff ankles. Keep the box at 18 in or lower. If your heels slam down or the contact is slow, use a lower box or go back to countermovement jumps.",
    { sets: 4, reps: "4", rest: "90 s" }, { contacts: 1 }),
  jump("line_hop", "Lateral line hops", "power_lat", "Floor line",
    "Feet together, hop side to side over a line with quick, quiet contacts and stiff ankles. Every landing counts as one rep.",
    { sets: 2, reps: "16", rest: "60 s" }, { contacts: 1 }),
  jump("skater_bound", "Skater bounds (continuous)", "power_lat", "Open floor",
    "Bound side to side from one leg to the other without a pause, as far as you can control. Push off the outside edge of the foot, like the recovery step after a wide ball.",
    { sets: 3, reps: "5/side", rest: "90 s" }, { contacts: 1 }),
  jump("split_step_go", "Split-step and go", "power_lat", "Open floor",
    "Small split-step hop, land on the balls of both feet and explode into two shuffle or crossover steps to one side; walk back. Alternate sides. A partner's point or clap as the signal makes it reactive.",
    { sets: 4, reps: "3/side", rest: "60-90 s" }, { contacts: 1 }),
  jump("sl_hop", "Single-leg hop (stick the landing)", "power_lat", "Floor",
    "Hop forward off one leg and land on the same leg; hold the landing 2 s with the knee over the toes. Short hops first; add distance only when every landing is quiet.",
    { sets: 3, reps: "3/leg", rest: "60-90 s" }, { contacts: 1 }),

  sprint("sprint_accel", "Acceleration sprint (10 m)", "Turf lane, court or any flat 20-m stretch; court or running shoes",
    "Two build-up runs first, at about 60% and 80% effort. Then, from a staggered stance, push hard for the first three steps and run through the 10-m line (about 11 yd) at full effort. Walk back and rest 60-90 s, so each sprint is as fast as the first. End the set if a hamstring tightens or you slow down.",
    { sets: 5, reps: "10 m", rest: "60-90 s" }, ["sprint_split", "sprint_turn"]),
  sprint("sprint_split", "Split-step sprint (15 m)", "Turf lane, court or any flat 25-m stretch; court or running shoes",
    "Small split-step hop, land on the balls of both feet and sprint 15 m as if chasing a short ball. Turn the first step to the left on one sprint and to the right on the next. One build-up run first; walk back and rest about 90 s between sprints.",
    { sets: 5, reps: "15 m", rest: "90 s" }, ["sprint_accel", "sprint_turn"]),
  sprint("sprint_turn", "Out-and-back sprint (5 m + 5 m)", "Two lines or cones 5 m apart; court shoes on a non-slip floor",
    "Sprint 5 m, plant the outside foot on the line with your hips low, turn and sprint back through the start: the stop and restart of a wide ball. Alternate the planting foot. Each sprint covers 10 m. Walk for 60-90 s between sprints.",
    { sets: 6, reps: "10 m", rest: "60-90 s" }, ["sprint_accel", "sprint_split"]),

  easy("z2_jog", "Easy jog (zone 2)", 20,
    "Conversational pace: you can speak in full sentences (RPE 3-4, about 60-70% of your maximum heart rate). Walk for a minute whenever your breathing climbs. Even ground or a treadmill is kinder to shins and knees; if shins, knees or an Achilles complain, swap to the incline walk or the bike for the same minutes."),
  easy("z2_jog_long", "Easy jog (zone 2), 30 min", 30,
    "The same conversational pace as the 20-min jog (RPE 3-4): if you could not hold a conversation, slow down or walk for a minute. Build up to 30 min by adding about 5 min a week, and swap to the incline walk or the bike if shins, knees or an Achilles complain."),
  { id: "wu_sprint", name: "Pre-sprint warm-up", cat: "Warm-up & mobility", type: "warmup", muscles: {}, power: {}, equipment: "Open floor, court or track", cue: "", alts: [], defaultRx: {}, location: "Anywhere", minutes: 7, routine: "sprint" },

  ptest("pt_cmj", "Test: countermovement jump (jump and reach)", 6, "Wall, chalk or tape, tape measure",
    "After two practice jumps, take 3 maximal jumps with an arm swing, about 1 min apart. Chalk a fingertip, mark your standing reach on the wall, then your highest touch; the jump is the difference. Record the best in inches under Progress, Power tests."),
  ptest("pt_broad", "Test: standing broad jump", 6, "Floor line, tape measure",
    "Toes behind a line; swing the arms and jump forward off two feet. Measure from the line to the back of the nearest heel. A jump counts only if you hold the landing. Best of 3, in inches."),
  ptest("pt_5105", "Test: 5-10-5 shuttle", 10, "3 lines 5 yd apart, phone timer or video",
    "Court shoes on a non-slip floor. Start on the middle line, sprint 5 yd to one side, 10 yd back across and 5 yd through the middle, touching each line with a foot. Two runs starting each way, 2 min rest between runs. Time each with a phone (video is the most repeatable) and record the best in seconds."),
  ptest("pt_mbrot", "Test: med-ball rotational throw", 8, "3-kg (6-lb) med ball, open floor or turf, tape measure",
    "Stand side-on to the throwing line in a forehand stance, rotate and throw for distance without stepping over the line. Best of 3 from each side, in feet. Use the same ball every test."),
  ptest("pt_serve", "Optional test: serve speed", 10, "Radar or a serve-speed phone app",
    "On court after the full warm-up: hit 10 first serves and record the fastest one that lands in, in mph. Use the same court and the same device each time.", "ESTC")
];

/* Edits to exercises kept from the baseline. */
const LIB_EDITS = {
  squat: { name: "Back squat", alts: ["ssb_squat", "front_squat"] },
  pogo: { power: { power_lower: 1 }, contacts: 1 },
  box_jump: { power: { power_lower: 1 }, contacts: 1, equipment: "Box, 12-20 in",
    cue: "Jump onto a box about knee height, land soft and quiet in a quarter squat, stand tall, then step down: never jump down. Landing on the box takes most of the impact out of the jump, which suits a heavier athlete." },
  cmj: { power: { power_lower: 1 }, contacts: 1 },
  lateral_bound: { power: { power_lat: 1 }, contacts: 1 },
  broad_jump: { power: { power_lat: 1 }, contacts: 1 },
  rec_review: { cue: "Log your 7-day average bodyweight, the squat e1RM, your tennis stats and a 1-5 rating for sleep, soreness, stress and energy. Adjust next week if two or more ratings are low." },
  t_match: { name: "Match play", cue: "A singles or doubles match against 3.0-3.5 players. Tally first serves in and out, double faults and unforced errors in Today. No opponent this week? The club's Rhythm & Drills clinic (Wed 6:30-7:30 pm) and Point Play (Sun 4-5 pm) are stand-ins, or book a ball machine and play serve +1 patterns." },
  wu_lower: { equipment: "Bike, band, light dumbbell" }
};

function buildLibrary(base) {
  const out = [];
  base.forEach((e) => {
    if (DROP.has(e.id)) return;
    const x = clone(e);
    if (LIB_EDITS[x.id]) Object.assign(x, clone(LIB_EDITS[x.id]));
    out.push(x);
  });
  /* New exercises go in after the last entry of their category, so the library keeps its order. */
  NEW_LIB.forEach((n) => {
    let at = -1;
    out.forEach((e, i) => { if (e.cat === n.cat) at = i; });
    if (at < 0) { out.forEach((e, i) => { if (e.cat === "Power (tennis)") at = i; }); }
    out.splice(at + 1, 0, clone(n));
  });
  const ids = new Set(out.map((e) => e.id));
  out.forEach((e) => { e.alts = (e.alts || []).filter((a) => ids.has(a)); });
  /* Warm-up cues name their routine's steps; the lower-body ramp-up is the squat's. */
  return out;
}

/* ------------------------------------------------------------------ weeks, cycles, blocks */
const CYCLES = [
  { n: 1, firstWeek: 1, lastWeek: 13, name: "Cycle 1 · Winter base", season: "Winter", inSeason: false,
    focus: "Learn to land, build the squat and get used to three matches a week while tennis is indoors. First test day Thursday Mar 18.",
    tennis: "Three matches a week from week 1: Wednesday evening, Saturday morning and Sunday morning. Track first-serve %, double faults and unforced errors; join a spring USTA 18 & Over team (league play starts Mar 5)." },
  { n: 2, firstWeek: 14, lastWeek: 26, name: "Cycle 2 · League season", season: "Spring", inSeason: true,
    focus: "In-season: squat intensity kept, about a third fewer lifting sets and jump contacts, so league matches get your best legs.",
    tennis: "League season: the Saturday match is the week's priority. Doubles positioning, serve +1 patterns, between-point routines; log every match." },
  { n: 3, firstWeek: 27, lastWeek: 40, name: "Cycle 3 · Summer power", season: "Summer", inSeason: false,
    focus: "Back to full volume for the year's best jump, throw and squat numbers; final test day Thursday Sep 23, then a year-review week.",
    tennis: "Toward 4.0: aggressive returns, transition to the net, second-serve pressure; summer tournaments, or the Aug 6-8 18 & Over sectionals if your team qualifies." }
];

const BLOCKS = {
  B1: { name: "Block 1 · Land and load", short: "Land + load",
    goal: "Learn the landing first: snap-downs, box jumps and stuck lateral bounds, plus low hops. Build squat and machine volume at RPE 6-8 and set your tennis and power baselines." },
  D: { name: "Deload", short: "Deload",
    goal: "About half the sets and jump contacts, lighter loads and easy effort (RPE 5-6). Matches stay, played relaxed." },
  B2: { name: "Block 2 · Strength and jump", short: "Strength",
    goal: "Heavier squat top sets (3-4 reps @ RPE 8) with back-offs; maximal squat jumps, countermovement jumps, broad jumps and continuous skater bounds." },
  B3: { name: "Block 3 · Reactive power", short: "Reactive",
    goal: "Heavy squat singles @ RPE 8-9 with few back-offs; short-contact work: low drop jumps, split-step starts and single-leg hops; the fastest med-ball throws of the cycle." },
  T: { name: "Taper + test", short: "Taper/Test",
    goal: "Volume down about half with intensity kept; test day on Thursday: jump, throw and shuttle tests, then one squat single at RPE 9." },
  TR: { name: "Transition", short: "Transition",
    goal: "Light week: two optional gym sessions and tennis for fun, then review the cycle and set up the next one." }
};

const HOLIDAY = {
  1: " New Year's Day is Friday Jan 1, your usual rest day, so nothing moves.",
  4: " Martin Luther King Jr. Day is Monday Jan 18: if you're off work, train in the late morning instead of 4:30 pm.",
  8: " Presidents' Day is Monday Feb 15: if you're off work, train in the late morning.",
  13: " Easter is Sunday Mar 28: keep Sunday's tennis short or skip it, and do the cycle review whenever suits.",
  23: " Memorial Day is Monday May 31: if you're off work, train in the late morning.",
  25: " Juneteenth is Saturday Jun 19, a match day; check the club's holiday hours the week before.",
  27: " July 4 is Sunday: the match, the 10:30 shop and the 1:00-3:30 prep all finish before the evening.",
  28: " Independence Day is observed on Monday Jul 5: if you're off work, train in the late morning.",
  37: " Labor Day is Monday Sep 6: if you're off work, train in the late morning."
};
const TEST_DATE = { 12: "Mar 18", 25: "Jun 17", 39: "Sep 23" };
const SEASON_NOTE = " League season: the same effort as an off-season week, with about a third fewer sets and jump contacts.";

function weekNote(n, c, pw, inSeason, last) {
  const cyc = CYCLES[c - 1];
  let t;
  switch (pw) {
    case "1":
      t = cyc.name + " starts. Calibration week: " + (c === 1
        ? "keep the squat at RPE 7 or below, learn the landings (snap-downs, box jumps, lateral bounds held for 2 s) and write down the machine settings and loads you use. Optional on Thursday, after the warm-up: run the four power tests once and log them under Progress, so the first test day has a baseline to beat."
        : "enter the squat max from your last test day in More, then keep the squat at RPE 7 or below and note the loads so the new number is confirmed.");
      break;
    case "2": t = "Add sets. Squat at RPE 7. Jumps: every landing quiet and held before you add height or distance."; break;
    case "3": t = "Squat up to RPE 7.5-8. The same jumps, a little higher or farther."; break;
    case "3b": t = "Fourth base week: squat 4 x 5 at RPE 8, the bridge to heavier work."; break;
    case "4": case "8": t = "Deload: fewer sets, lighter loads and about half the jump contacts, back on the block-1 landings and box jumps. Matches stay; play them relaxed."; break;
    case "5": t = "Block 2 starts: one top squat set @ RPE 8, then back-offs. The jumps become squat jumps, countermovement jumps and continuous skater bounds."; break;
    case "6": t = "Top squat sets @ RPE 8. Try to beat last week's jump height or broad-jump distance by a little."; break;
    case "6b": t = "Another week of top sets @ RPE 8 (the summer cycle's extra week)."; break;
    case "7": t = "Hardest week of block 2: squat triples @ RPE 8-8.5."; break;
    case "9": t = "Block 3: a heavy squat single @ RPE 8, then back-offs. Jumps turn reactive: low drop jumps, split-step starts and single-leg hops with the shortest ground contact you can manage. Ramp up in 4-6 jumps and set the safety arms."; break;
    case "10": t = "Heaviest squat single of the cycle (RPE 8.5-9). Update your squat e1RM from it; next week's test single builds on it."; break;
    case "11": t = "Taper: a light squat single on Monday, light machines on Tuesday, test day Thursday " + TEST_DATE[n] + " at West Coast Strength (jump, throw and shuttle tests, then one squat single at RPE 9) and full rest on Friday. All three matches stay."; break;
    case "12": t = last
      ? "Year-review week: light optional sessions and tennis for fun. Compare all three test days and set up the next year."
      : "Transition: two light, optional gym sessions and tennis for fun. Review the cycle, enter your new squat max and compare your power tests before the next cycle starts."; break;
    default: t = "";
  }
  const lightWeek = pw === "4" || pw === "8" || pw === "11" || pw === "12";
  if (inSeason && !lightWeek && pw !== "1") t += SEASON_NOTE;
  if (inSeason && pw === "1") t += SEASON_NOTE;
  return t + (HOLIDAY[n] || "");
}
function countsNote(pw, inSeason) {
  if (pw === "4" || pw === "8") return "Deload week: sets and jump contacts are about halved and easy sets count at half credit, so counted sets fall to roughly a third of normal on purpose.";
  if (pw === "11") return "Taper and test week: low counts are expected.";
  if (pw === "12") return "Transition week: low counts are expected.";
  if (pw === "1") return "Calibration week: volume is set low on purpose, so some groups sit below target.";
  if (pw === "10" && !inSeason) return "Heaviest squat single of the cycle: the squat's back-off and speed sets drop on purpose, so quads sit just under target.";
  if (inSeason) return "League season: about a third fewer lifting sets and jump contacts on purpose, so some groups sit near or below the bottom of their range.";
  return null;
}

function buildWeeks(base) {
  return base.filter((w) => w.n >= 13).map((w) => {
    const n = w.n - 12; const c = w.cycle - 1; const pw = String(w.patternWeek);
    const inSeason = c === 2;
    const cn = countsNote(pw, inSeason);
    return {
      countsNote: cn, relaxedTargets: cn != null, n, cycle: c, cycleWeek: w.cycleWeek, patternWeek: pw,
      calibration: pw === "1", inSeason, start: w.start, end: w.end, label: w.label, block: w.block, deload: !!w.deload,
      notes: weekNote(n, c, pw, inSeason, n === 40)
    };
  });
}

/* ------------------------------------------------------------------ the squat */
const st = (sets, reps, lo, hi) => ({ kind: "straight", sets, reps, rpe: [lo, hi == null ? lo : hi] });
const top = (reps, lo, hi) => ({ kind: "top", sets: 1, reps, rpe: [lo, hi == null ? lo : hi] });
const back = (sets, reps, pctOfTop) => ({ kind: "backoff", sets, reps, pctOfTop });
const pct = (sets, reps, p) => ({ kind: "pct", sets, reps, pct: p });

/* Monday's heavy squat by pattern week; in the league season, straight and back-off sets drop by one. */
const HEAVY = {
  "1": [st(3, 6, 6, 7)], "2": [st(4, 6, 7)], "3": [st(4, 6, 7.5, 8)], "3b": [st(4, 5, 8)],
  "4": [pct(2, 5, 0.72)],
  "5": [top(4, 7.5, 8), back(3, 4, 0.92)], "6": [top(4, 8), back(3, 4, 0.92)], "6b": [top(4, 8), back(3, 4, 0.92)],
  "7": [top(3, 8, 8.5), back(3, 3, 0.92)],
  "8": [pct(2, 3, 0.72)],
  "9": [top(1, 8), back(3, 3, 0.88)], "10": [top(1, 8.5, 9), back(2, 3, 0.88)],
  "11": [top(1, 7.5), pct(2, 2, 0.8)],
  "12": [pct(2, 5, 0.68)]
};
/* Thursday's speed squat: light, fast, well short of failure. None in the taper and transition weeks. */
const SPEED = {
  "1": [pct(4, 3, 0.6)], "2": [pct(5, 3, 0.62)], "3": [pct(5, 3, 0.65)], "3b": [pct(6, 2, 0.68)],
  "4": [pct(3, 3, 0.55)],
  "5": [pct(5, 2, 0.7)], "6": [pct(5, 2, 0.72)], "6b": [pct(5, 2, 0.72)], "7": [pct(6, 2, 0.75)],
  "8": [pct(3, 2, 0.6)],
  "9": [pct(4, 2, 0.72)], "10": [pct(3, 2, 0.7)],
  "11": [], "12": []
};
const LIGHT = { "4": 1, "8": 1, "11": 1, "12": 1 };

function buildMainRx(weeks) {
  const heavy = {}; const speed = {}; const test = {};
  weeks.forEach((w) => {
    const pw = w.patternWeek; const cut = w.inSeason && !LIGHT[pw] && pw !== "1";
    heavy[w.n] = clone(HEAVY[pw]).map((g) => { if (cut && (g.kind === "straight" || g.kind === "backoff")) g.sets = Math.max(1, g.sets - 1); return g; });
    speed[w.n] = clone(SPEED[pw]).map((g) => { if (cut) g.sets = Math.max(2, g.sets - 1); return g; });
    test[w.n] = pw === "11" ? [top(1, 9)] : [];
  });
  return {
    squat_mon: { exId: "squat", e1rmKey: "squat", factor: 1, weeks: heavy },
    squat_thu: { exId: "speed_squat", e1rmKey: "squat", factor: 1, submax: true, weeks: speed },
    squat_test: { exId: "squat", e1rmKey: "squat", factor: 1, weeks: test }
  };
}

/* ------------------------------------------------------------------ jumps, throws and machines */
const KEYS = ["W1", "B1", "D", "B2", "B3", "T", "TR", "S:B1", "S:B2", "S:B3"];
/* row("3x8-12@8") or null per key, in KEYS order. */
function rx(spec) {
  if (spec == null || spec === "-") return null;
  const m = /^(\d+)x([^@]+?)(?:@(.+))?$/.exec(spec);
  if (!m) throw new Error("bad rx " + spec);
  return { sets: Number(m[1]), reps: m[2], rpe: m[3] || "-" };
}
function table(list, exByBlock) {
  if (list.length !== KEYS.length) throw new Error("rx table needs " + KEYS.length + " entries");
  const t = {};
  KEYS.forEach((k, i) => { t[k] = rx(list[i]); });
  if (exByBlock) {
    if (exByBlock.length !== KEYS.length) throw new Error("exByBlock needs " + KEYS.length + " entries");
    t.exByBlock = {};
    KEYS.forEach((k, i) => { if (exByBlock[i]) t.exByBlock[k] = exByBlock[i]; });
  }
  return t;
}

/*               W1          B1          D           B2          B3          T           TR          S:B1        S:B2        S:B3 */
const ACC = {
  /* Monday: vertical jumps and landings */
  pogo: table(["2x10", "3x12", "2x10", "2x12", "2x10", "2x8", "2x10", "2x12", "2x10", "2x8"]),
  jump_a: table(["2x5", "3x5", "2x4", "3x4", "2x3", "-", "-", "2x5", "2x4", "2x3"],
    ["snap_down", "snap_down", "snap_down", "squat_jump", "squat_jump", null, null, "snap_down", "squat_jump", "squat_jump"]),
  jump_b: table(["2x4", "4x4", "2x3", "4x4", "4x4", "2x3", "2x4", "3x4", "3x4", "3x4"],
    ["box_jump", "box_jump", "box_jump", "cmj", "drop_jump", "cmj", "box_jump", "box_jump", "cmj", "drop_jump"]),
  /* Thursday: lateral, horizontal and reactive */
  line_hop: table(["2x12", "2x16", "2x12", "2x12", "2x10", "-", "2x12", "2x12", "2x12", "2x10"]),
  lat_a: table(["2x3/side", "3x4/side", "2x3/side", "3x5/side", "4x3/side", "-", "2x3/side", "2x4/side", "2x5/side", "3x3/side"],
    ["lateral_bound", "lateral_bound", "lateral_bound", "skater_bound", "split_step_go", null, "lateral_bound", "lateral_bound", "skater_bound", "split_step_go"]),
  lat_b: table(["-", "3x3", "2x3", "3x4", "3x3/leg", "-", "-", "2x3", "2x4", "2x3/leg"],
    [null, "broad_jump", "broad_jump", "broad_jump", "sl_hop", null, null, "broad_jump", "broad_jump", "sl_hop"]),
  /* Sprints: short accelerations with full rest. The second slot serves the sessions built around sprints. */
  sprint: table(["4x10 m", "5x10 m", "3x10 m", "5x15 m", "6x10 m", "-", "-", "4x10 m", "4x15 m", "4x10 m"],
    ["sprint_accel", "sprint_accel", "sprint_accel", "sprint_split", "sprint_turn", null, null, "sprint_accel", "sprint_split", "sprint_turn"]),
  sprint_b: table(["3x10 m", "4x10 m", "2x10 m", "4x10 m", "4x10 m", "-", "-", "3x10 m", "3x10 m", "3x10 m"],
    ["sprint_turn", "sprint_turn", "sprint_turn", "sprint_turn", "sprint_accel", null, null, "sprint_turn", "sprint_turn", "sprint_accel"]),
  /* Medicine-ball throws */
  mb_ohthrow: table(["2x5", "3x5", "2x4", "3x5", "3x4", "2x3", "-", "2x5", "2x5", "2x4"]),
  mb_b: table(["2x5", "3x5", "2x4", "3x5", "3x4", "-", "-", "2x5", "2x5", "2x4"],
    ["mb_slam", "mb_slam", "mb_slam", "mb_chest_pass", "mb_chest_pass", null, null, "mb_slam", "mb_chest_pass", "mb_chest_pass"]),
  mb_scoop: table(["2x4/side", "3x4/side", "2x3/side", "3x4/side", "3x3/side", "2x3/side", "-", "2x4/side", "2x4/side", "2x3/side"]),
  mb_side_toss: table(["2x4/side", "3x4/side", "2x3/side", "3x4/side", "3x3/side", "-", "-", "2x4/side", "2x4/side", "2x3/side"]),

  /* Monday machines */
  leg_press_sl: table(["2x10/leg@7", "3x8-10/leg@8", "2x8/leg@6", "3x6-8/leg@8", "2x6-8/leg@8", "-", "2x10/leg@7", "2x8-10/leg@8", "2x6-8/leg@8", "2x6-8/leg@8"]),
  seated_leg_curl: table(["2x10@7", "3x8-12@8", "2x10@6", "3x8-10@8", "3x6-8@8", "2x8@6", "2x12@7", "2x8-12@8", "2x8-10@8", "2x6-8@8"]),
  calf_stand: table(["2x10-12@7", "3x8-12@8", "2x10@6", "3x8-12@8-9", "3x8-10@8", "2x10@7", "2x12@7", "2x8-12@8", "2x8-12@8-9", "2x8-10@8"]),
  adductor_machine: table(["2x12@7", "2x12-15@8", "1x12@6", "2x10-12@8", "2x10-12@8", "-", "2x12@7", "2x12-15@8", "2x10-12@8", "1x10-12@8"]),
  abductor_machine: table(["2x15@7", "2x12-20@9", "1x15@6", "2x12-20@9", "2x12-20@9", "-", "2x15@7", "1x12-20@9", "1x12-20@9", "1x12-20@9"]),
  pallof: table(["2x10/side@7", "2x10/side@7", "2x10/side@6", "2x10/side@7", "2x10/side@7", "2x10/side@7", "2x10/side@7", "2x10/side@7", "2x10/side@7", "2x10/side@7"]),

  /* Tuesday machines and cables */
  machine_chest_press: table(["2x10@7", "3x8-12@8", "2x8@6", "3x6-10@8", "3x6-8@8", "2x8@7", "2x10@7", "2x8-12@8", "2x6-10@8", "2x6-8@8"]),
  pulldown: table(["3x10@7", "3x10-12@8", "2x10@6", "3x8-12@8", "3x8-10@8", "2x10@7", "2x12@7", "2x10-12@8", "2x8-12@8", "2x8-10@8"]),
  cable_row: table(["2x10@7", "3x8-12@8", "2x10@6", "3x8-10@8", "3x8-10@8", "2x10@7", "2x12@7", "2x8-12@8", "2x8-10@8", "2x8-10@8"]),
  machine_shoulder_press: table(["2x10@7", "2x10-12@8", "1x10@6", "2x8-10@8", "2x8-10@8", "-", "2x10@7", "2x10-12@8", "2x8-10@8", "1x8-10@8"]),
  lateral_cable: table(["2x15@7", "3x12-20@9", "2x15@6", "3x12-20@9", "3x12-20@9", "2x15@7", "2x15@8", "2x12-20@9", "2x12-20@9", "2x12-20@9"]),
  rear_delt_fly: table(["2x15@7", "2x12-20@9", "1x15@6", "2x12-20@9", "2x12-20@9", "-", "2x15@8", "2x12-20@9", "2x12-20@9", "1x12-20@9"]),
  er_9090: table(["2x12@7", "3x12-15@8", "2x12@6", "3x12-15@8", "3x12-15@8", "2x12@7", "2x15@7", "2x12-15@8", "2x12-15@8", "2x12-15@8"]),
  pushdown: table(["2x12@7", "2x10-15@9", "1x12@6", "2x10-15@9", "2x10-15@9", "-", "2x12@8", "2x10-15@9", "2x10-15@9", "1x10-15@9"]),
  cable_curl: table(["2x12@7", "2x10-15@9", "1x12@6", "2x10-15@9", "2x10-15@9", "-", "2x12@8", "1x10-15@9", "1x10-15@9", "1x10-15@9"]),
  woodchop: table(["2x8/side@7", "2x8-10/side@8", "1x8/side@6", "2x8-10/side@8", "2x8-10/side@8", "-", "2x10/side@7", "2x8-10/side@8", "2x8-10/side@8", "1x8-10/side@8"]),
  cable_wrist_ext: table(["2x12@6", "2x12-15@7", "2x12@6", "2x12-15@7", "2x12-15@7", "2x12@6", "2x12@6", "2x12-15@7", "2x12-15@7", "2x12-15@7"]),

  /* Thursday machines */
  hip_thrust_machine: table(["2x10@7", "3x8-12@8", "2x8@6", "3x6-10@8", "2x6-8@8", "-", "2x10@7", "2x8-12@8", "2x6-10@8", "2x6-8@8"]),
  lying_leg_curl: table(["2x10@7", "2x10-12@8", "1x10@6", "2x8-10@8", "2x8-10@8", "-", "-", "2x10-12@8", "1x8-10@8", "1x8-10@8"]),
  back_ext: table(["2x10@7", "2x10-15@8", "1x10@6", "2x10-15@8", "2x10-12@8", "-", "2x12@7", "1x10-15@8", "1x10-15@8", "1x10-12@8"]),
  calf_seated: table(["2x12@7", "2x10-15@9", "1x12@6", "2x10-15@9", "2x10-15@9", "-", "2x15@7", "1x10-15@9", "1x10-15@9", "1x10-15@9"]),
  pec_deck: table(["2x12@7", "2x12-15@9", "1x12@6", "2x12-15@9", "2x10-12@9", "-", "-", "1x12-15@9", "1x12-15@9", "1x10-12@9"]),
  machine_row: table(["2x10@7", "2x10-12@8", "1x10@6", "2x8-12@8", "2x8-10@8", "-", "2x12@7", "2x10-12@8", "2x8-12@8", "1x8-10@8"]),
  face_pull: table(["2x15@7", "2x15@8", "2x15@6", "2x15@8", "2x15@8", "2x15@7", "2x15@7", "2x15@8", "2x15@8", "2x15@8"]),
  cable_crunch: table(["2x12@7", "2x10-15@8-9", "1x12@6", "2x10-15@9", "2x10-15@9", "-", "2x15@8", "1x10-15@8-9", "1x10-15@9", "1x10-15@9"])
};

/* ------------------------------------------------------------------ tennis: three matches a week */
const tx = (minutes, focus, plan) => ({ minutes, focus, plan });
const TENNIS = {
  wed: {
    B1: tx(90, "Match: consistency first", "20 warm-up serves, then a pro set or two short sets against a 3.0-3.5 player. Theme: high-percentage cross-court targets, net clearance of 3-5 ft, a split-step before every ball your opponent hits. Tally first serves in and out, double faults and unforced errors."),
    D: tx(90, "Relaxed match", "Doubles or an easy set at about 70% pace. No chasing wide balls at full speed; keep the feel, save the legs."),
    B2: tx(90, "Match: direction and the net", "Play with one rule: every short ball is an approach, split-step and first volley. First serves go to a called target (T, body or wide). Tally net points won."),
    B3: tx(90, "Match: first step under pressure", "Tiebreak-heavy format: two no-ad sets, or one set and a 10-point tiebreak. Theme: an explosive first step out of the split-step on every return, and serve +1 and return +1 patterns."),
    T: tx(90, "Easy match", "A relaxed set or doubles at match rhythm, then stop. Test day is tomorrow, so no extra sets."),
    TR: tx(90, "Social play", "Social doubles or a fun set. No stats this week."),
    "S:B1": tx(90, "Midweek match: patterns for Saturday", "A practice match or club ladder match. Rehearse the patterns you want on Saturday: serve +1, return +1, and for doubles the I-formation and Australian formation."),
    "S:B2": tx(90, "Midweek match: doubles and transition", "Doubles if you can get it: approach and first volley, poach and switch, lob defence. Finish with a tiebreak."),
    "S:B3": tx(90, "Midweek match: sharpen", "One set with points that start on a second serve, then a 10-point tiebreak. Leave the court fresh for Saturday.")
  },
  sat: {
    B1: tx(120, "Match: no free points", "The week's long match: best of three sets against a 3.0-3.5 player. High-percentage cross-court play. Tally first-serve %, double faults and unforced errors per set."),
    D: tx(120, "Social doubles", "Relaxed sets or doubles; keep the effort easy."),
    B2: tx(120, "Match: patterns", "Best of three sets. Serve +1 forehand; attack short balls and finish at the net. Tally net points won."),
    B3: tx(120, "Competitive match", "A USTA, ladder or challenge match with full stats; write three notes after it."),
    T: tx(120, "Match, two days after the test", "Play as usual. Thursday's test was short, so the legs should be ready; if they feel heavy, play doubles."),
    TR: tx(120, "Play for fun", "Match play or social doubles."),
    "S:B1": tx(120, "League match (or match play)", "League match when one is scheduled; otherwise best of three sets against a 3.5 player. Log first-serve %, double faults, unforced errors and net points won, and write three notes after each match."),
    "S:B2": tx(120, "League match (or match play)", "League match when one is scheduled; otherwise a full practice match. Between points: the same routine every time (breathe, plan the serve or return, go)."),
    "S:B3": tx(120, "League match (or match play)", "League match when one is scheduled; otherwise a full practice match with tiebreaks at 5-5. Log every match.")
  },
  sun: {
    B1: tx(90, "Match: serve and return", "A second match on tired legs is where footwork habits show. Two short sets or a pro set; returns aimed deep middle, second serves with spin. Doubles is a good choice here."),
    D: tx(90, "Easy doubles", "Relaxed doubles; nothing at full speed."),
    B2: tx(90, "Match: doubles and the net", "Doubles, or singles with serve-and-volley on first serves. Both-up positioning and poach timing."),
    B3: tx(90, "Match: pressure points", "Sets that start at 2-2, or tiebreak sets. Play every point as a 30-all point."),
    T: tx(90, "Match", "A normal match; finish the week with the meal prep."),
    TR: tx(90, "Play for fun or retest", "Social play, or use the hour to retest your tennis metrics: rally streak, serve percentages and, if you have a radar or an app, serve speed."),
    "S:B1": tx(90, "Match or doubles practice", "If Saturday was a league match, play light doubles today; otherwise a full practice match."),
    "S:B2": tx(90, "Match or doubles practice", "If Saturday was a league match, play light doubles today; otherwise a full practice match."),
    "S:B3": tx(90, "Light match", "Doubles or a relaxed set; the league match is the priority, so stop while you still feel fresh.")
  }
};

/* ------------------------------------------------------------------ layouts */
function makeLayout(days) {
  const out = {};
  Object.keys(days).forEach((d) => {
    let n = 0;
    out[d] = days[d].map((s) => {
      const items = s.items.map((it) => {
        const x = typeof it === "string" ? { exId: it } : Object.assign({}, it);
        n += 1;
        const o = { exId: x.exId };
        if (x.rxKey) o.rxKey = x.rxKey;
        if (x.note) o.note = x.note;
        o.uid = x.uid || (d + "-" + s.id + "-" + n);
        return o;
      });
      const o = { id: s.id, type: s.type, title: s.title, location: s.location, time: s.time, items };
      if (s.note) o.note = s.note;
      if (s.durationMin != null) o.durationMin = s.durationMin;
      return o;
    });
  });
  return out;
}
const acc = (exId, rxKey) => ({ exId, rxKey: rxKey || exId });
const GYM = "West Coast Strength";
const CLUB = "Eugene Swim & Tennis";

const night = {
  mon: { id: "mon_night", type: "recovery", title: "Night recovery: legs", location: "Home", time: "8:00-8:40 pm", durationMin: 40,
    note: "The hardest leg session of the week, so this is the main boots night. No ice on the legs: you want the training signal.",
    items: [{ exId: "rec_foam", note: "quads, adductors, glutes, calves" }, { exId: "rec_gun", note: "hamstrings and calves, 2.5 min each" }, { exId: "rec_boots", note: "25 min after the hardest leg day; do the arm stretch while they run" }, "rec_stretch_arm", "rec_winddown"] },
  tue: { id: "tue_night", type: "recovery", title: "Night recovery: shoulders", location: "Home", time: "8:00-8:40 pm", durationMin: 40,
    items: [{ exId: "rec_pvc", note: "pass-throughs + thoracic rotations" }, { exId: "rec_lacrosse", note: "pecs, back of the serving shoulder" }, { exId: "rec_gun", note: "lats, triceps" }, "rec_stretch_arm", { exId: "rec_winddown", note: "match tomorrow evening" }] },
  wed: { id: "wed_night", type: "recovery", title: "Night recovery: hitting arm", location: "Home", time: "8:30-9:00 pm", durationMin: 30,
    note: "Short routine after a late match and dinner.",
    items: ["rec_stretch_arm", { exId: "rec_gun", note: "forearm extensors, upper back" }, { exId: "rec_ice", note: "elbow or shoulder, only if sore" }, "rec_winddown"] },
  thu: { id: "thu_night", type: "recovery", title: "Night recovery: hips and calves", location: "Home", time: "8:00-8:40 pm", durationMin: 40,
    items: [{ exId: "rec_foam", note: "glutes, side of the hip, calves" }, { exId: "rec_lacrosse", note: "feet, side of the hip" }, { exId: "rec_boots", note: "25 min: matches on Saturday and Sunday" }, "rec_stretch_arm", "rec_winddown"] },
  fri: { id: "fri_night", type: "recovery", title: "Long recovery evening", location: "Home", time: "7:45-8:45 pm", durationMin: 60,
    items: [{ exId: "rec_foam", note: "full body" }, "rec_pvc", { exId: "rec_gun", note: "any tight spots" }, "rec_stretch_arm", { exId: "rec_winddown", note: "lights out 9:30 for Saturday's match" }] },
  sat: { id: "sat_night", type: "recovery", title: "Night recovery: match day", location: "Home", time: "8:00-8:40 pm", durationMin: 40,
    items: ["rec_stretch_arm", { exId: "rec_ice", note: "shoulder or elbow, only if sore" }, { exId: "rec_boots", note: "25 min after the longest match; another match tomorrow" }, { exId: "rec_gun", note: "forearms, pecs, lats" }, "rec_winddown"] },
  sun: { id: "sun_night", type: "recovery", title: "Weekly check-in + wind-down", location: "Home", time: "8:00-8:45 pm", durationMin: 45,
    note: "Cupping, if you use it, goes here: three days before you next play.",
    items: ["rec_review", { exId: "rec_pvc", note: "5 min" }, { exId: "rec_cupping", note: "optional; lats or upper back" }, "rec_stretch_arm", { exId: "rec_winddown", note: "lights out 9:30; squat day tomorrow" }] }
};
const rest = { id: "fri_rest", type: "rest", title: "Rest day", location: "Anywhere", time: "Evening off", note: "Full rest from training, between Thursday's gym session and the weekend's two matches. Optional easy walk.", items: [{ exId: "walk", note: "optional 20-30 min" }] };
const prep = { id: "sun_prep", type: "life", title: "Meal prep for the week", location: "Home", time: "1:00-3:30 pm", durationMin: 150, items: ["meal_prep"] };

const match = (day, title, time, minutes, note, exId) => ({
  id: day + "_tennis", type: "tennis", title, location: day === "sat" ? CLUB : CLUB + " (indoor)", time, durationMin: minutes, note,
  items: ["arm_care", { exId: exId || "t_match", rxKey: "tennis_" + day }]
});
const WED_NOTE = "Match one of three. Pre-tennis warm-up at 6:00, first ball by 6:15. Move your afternoon snack to about 4:30 pm; dinner after tennis, about 7:45 pm. No opponent? The club's Rhythm & Drills clinic runs 6:30-7:30 pm.";
const SAT_NOTE = "The week's long match, two days after the last gym session and a rest day. In the league season this is the league match.";
const SUN_NOTE = "Match three: shorter, and a good day for doubles. Done by 10:00 so the 10:30 shop and the 1:00 pm cook keep their times.";

const monLift = (note) => ({ id: "mon_lift", type: "lift", title: "Gym A: jumps + heavy squat + legs", location: GYM, time: "4:30-5:55 pm", durationMin: 85,
  note: note || "Jumps come first, while you are fresh; then the squat; then machines. Rest 60-90 s between jump sets so every rep is a best effort, and stop a set when landings get loud. Superset leg curls with standing calf raises, and the adductor with the abductor machine; Pallof presses last.",
  items: ["wu_lower", acc("pogo"), acc("snap_down", "jump_a"), acc("box_jump", "jump_b"), acc("squat", "squat_mon"), acc("leg_press_sl"), acc("seated_leg_curl"), acc("calf_stand"), acc("adductor_machine"), acc("abductor_machine"), acc("pallof")] });
const tueLift = (note) => ({ id: "tue_lift", type: "lift", title: "Gym B: throws + upper-body machines", location: GYM, time: "4:30-5:55 pm", durationMin: 85,
  note: note || "No leg work today: the legs rest between Monday's squat and Wednesday's match. Throw every ball as hard as you can and rest about a minute between sets. Superset the lateral raise with the reverse pec deck, external rotation with the wrist extension, and pushdowns with curls.",
  items: ["wu_upper", acc("mb_ohthrow"), acc("mb_slam", "mb_b"), acc("mb_scoop"), acc("machine_chest_press"), acc("pulldown"), acc("cable_row"), acc("machine_shoulder_press"), acc("lateral_cable"), acc("rear_delt_fly"), acc("er_9090"), acc("cable_wrist_ext"), acc("pushdown"), acc("cable_curl"), acc("woodchop")] });
const thuLift = (note) => ({ id: "thu_lift", type: "lift", title: "Gym C: lateral jumps + sprints + speed squat + hips", location: GYM, time: "4:30-6:00 pm", durationMin: 90,
  note: note || "The tennis-movement day: side-to-side and reactive jumps, short sprints on the turf, then a light, fast squat. Sprint while you are fresh, with a full minute or more between sprints. Nothing here should leave you sore, because Saturday's match is two days away. Superset the hip thrust with the lying leg curl, back extension with seated calf raise, pec deck with the machine row, and face pulls with cable crunches.",
  items: ["wu_lower", acc("line_hop"), acc("lateral_bound", "lat_a"), acc("broad_jump", "lat_b"), acc("sprint_accel", "sprint"), acc("mb_side_toss"), acc("speed_squat", "squat_thu"), acc("hip_thrust_machine"), acc("lying_leg_curl"), acc("back_ext"), acc("calf_seated"), acc("pec_deck"), acc("machine_row"), acc("face_pull"), acc("cable_crunch")] });
const jog = (id, time, exId, note, title) => ({ id, type: "z2", title: title || "Easy jog", location: GYM + " treadmill or outdoors", time, durationMin: exId === "z2_jog_long" ? 30 : 20, note, items: [exId || "z2_jog"] });
const TUE_JOG_NOTE = "Twenty easy minutes after the upper-body session, on the one gym day with no jumps and no squats. Keep it conversational: its job is general aerobic fitness, which helps you recover between hard efforts, and it should not leave your legs tired for tomorrow's match.";

function defaultDays() {
  return {
    mon: [monLift(), night.mon],
    tue: [tueLift(), jog("tue_jog", "6:00-6:20 pm", "z2_jog", TUE_JOG_NOTE), night.tue],
    wed: [match("wed", "Tennis: midweek match", "6:00-7:30 pm", 90, WED_NOTE), night.wed],
    thu: [thuLift(), night.thu],
    fri: [rest, night.fri],
    sat: [match("sat", "Tennis: long match", "9:00-11:00 am", 120, SAT_NOTE), night.sat],
    sun: [match("sun", "Tennis: third match", "8:30-10:00 am", 90, SUN_NOTE), prep, night.sun]
  };
}
/* ------------------------------------------------------------------ options for each day */
/* Each weekday offers its planned session (first) and two or three alternatives. An option replaces the day's
   main session; night recovery and meal prep stay. The app marks one as recommended from what was logged in the
   six days before (see tools/options.js). */
const lite = (id, title, time, minutes, note, items) => ({ id, type: "lift", title, location: GYM, time, durationMin: minutes, note, items });
const OUT = "Any court, turf lane or track";
const tennis = (id, title, time, minutes, note, items, location) => ({ id, type: "tennis", title, location: location || CLUB + " (indoor)", time, durationMin: minutes, note, items: ["arm_care"].concat(items) });
function optionDefs() {
  const std = defaultDays();
  return {
    mon: [
      { id: "mon_std", label: "Gym A: jumps + heavy squat + legs", blurb: "The plan as written.", sessions: [std.mon[0]] },
      { id: "mon_express", label: "Gym A express", blurb: "Short on time: two jump exercises, the heavy squat and three machines.", light: true,
        sessions: [lite("mon_lift_x", "Gym A express: jumps + heavy squat", "4:30-5:25 pm", 55,
          "The short version of Gym A: the jumps and the squat are the session; the three machines are a bonus. Rest fully between jump sets and squat sets even though time is short.",
          ["wu_lower", acc("pogo"), acc("box_jump", "jump_b"), acc("squat", "squat_mon"), acc("seated_leg_curl"), acc("calf_stand"), acc("pallof")])] },
      { id: "mon_speed", label: "Gym A with sprints", blurb: "For a week when the sprints were missed: two jump exercises, sprints, the heavy squat and three machines.", due: ["sprint"],
        sessions: [lite("mon_lift_s", "Gym A: jumps + sprints + heavy squat", "4:30-5:55 pm", 85,
          "Sprints take the place of the landing drill and three machines today. Jump, then sprint on the turf while you are fresh, with a full minute or more between sprints; then the squat as usual.",
          ["wu_lower", acc("pogo"), acc("box_jump", "jump_b"), acc("sprint_accel", "sprint"), acc("squat", "squat_mon"), acc("leg_press_sl"), acc("seated_leg_curl"), acc("calf_stand")])] }
    ],
    tue: [
      { id: "tue_std", label: "Gym B + easy jog", blurb: "The plan as written: throws, upper-body machines, then 20 easy minutes.", sessions: [std.tue[0], std.tue[1]] },
      { id: "tue_gym", label: "Gym B only", blurb: "No jog today. The Friday option can carry it.", sessions: [std.tue[0]] },
      { id: "tue_express", label: "Gym B express + 30-min jog", blurb: "A shorter upper-body session and a longer easy jog.", light: true,
        sessions: [lite("tue_lift_x", "Gym B express: throws + upper-body machines", "4:30-5:20 pm", 50,
          "The short version of Gym B: two throws, the three big machines and the shoulder work.",
          ["wu_upper", acc("mb_ohthrow"), acc("mb_scoop"), acc("machine_chest_press"), acc("pulldown"), acc("cable_row"), acc("lateral_cable"), acc("er_9090")]),
          jog("tue_jog_l", "5:25-5:55 pm", "z2_jog_long", "Thirty easy minutes at a pace you could talk at. Walk for a minute whenever your breathing climbs.", "Easy jog, 30 min")] }
    ],
    wed: [
      { id: "wed_std", label: "Match", blurb: "The plan as written.", sessions: [std.wed[0]] },
      { id: "wed_practice", label: "No opponent: serve basket + clinic", blurb: "Serve practice, then the club's Rhythm & Drills clinic (6:30-7:30 pm).",
        sessions: [tennis("wed_practice", "Tennis: serve basket + clinic", "6:00-7:30 pm", 90,
          "A stand-in for a week with no opponent: 30 min with a basket of serves to targets, then the clinic. Count first serves in and out as you would in a match.", ["t_lesson"])] },
      { id: "wed_speed", label: "No court: sprints + easy jog", blurb: "A 35-min speed session and 20 easy minutes, anywhere flat.",
        sessions: [Object.assign(lite("wed_speed", "Speed session: sprints + footwork", "6:00-6:35 pm", 35,
          "For an evening with no court. Warm up fully, then sprint with a full minute or more between efforts: stop while every sprint is still fast.",
          ["wu_sprint", acc("line_hop"), acc("sprint_accel", "sprint"), acc("sprint_turn", "sprint_b")]), { location: OUT }),
          jog("wed_jog", "6:40-7:00 pm", "z2_jog", "Twenty easy minutes to finish, at a pace you could talk at.")] }
    ],
    thu: [
      { id: "thu_std", label: "Gym C: lateral jumps + sprints + speed squat + hips", blurb: "The plan as written.", sessions: [std.thu[0]] },
      { id: "thu_express", label: "Gym C express", blurb: "Short on time: two jump exercises, the sprints, the speed squat and three machines.", light: true,
        sessions: [lite("thu_lift_x", "Gym C express: lateral jumps + sprints + speed squat", "4:30-5:30 pm", 60,
          "The short version of Gym C. Keep the rests between jumps and sprints: they are what make the session work.",
          ["wu_lower", acc("line_hop"), acc("lateral_bound", "lat_a"), acc("sprint_accel", "sprint"), acc("speed_squat", "squat_thu"), acc("hip_thrust_machine"), acc("lying_leg_curl"), acc("face_pull")])] },
      { id: "thu_court", label: "Court speed day (no gym)", blurb: "Lateral jumps and two sprint drills on a court, turf lane or track.",
        sessions: [Object.assign(lite("thu_court", "Court speed: lateral jumps + sprints", "4:30-5:15 pm", 45,
          "For a day you cannot get to the gym. Warm up fully. Jumps first, then the sprints, each with a full minute or more of rest.",
          ["wu_sprint", acc("line_hop"), acc("lateral_bound", "lat_a"), acc("sprint_accel", "sprint"), acc("sprint_turn", "sprint_b")]), { location: OUT })] },
      { id: "thu_gym_a", label: "Make-up: Gym A (heavy squat)", blurb: "For a week when Monday was missed: the heavy squat is worth more than this week's sprints.", due: ["squat"],
        sessions: [lite("thu_gym_a", "Gym A (moved from Monday): jumps + heavy squat + legs", "4:30-5:55 pm", 85,
          "Monday's session, moved. Saturday's match is two days away, which is as close as a heavy squat should sit to a match, so stop each machine set with a rep or two in hand.",
          std.mon[0].items)] }
    ],
    fri: [
      { id: "fri_std", label: "Rest day", blurb: "The plan as written.", light: true, sessions: [std.fri[0]] },
      { id: "fri_jog", label: "Easy jog", blurb: "Twenty easy minutes, for a week when Tuesday's jog was skipped or you want a second one.",
        sessions: [jog("fri_jog", "5:00-5:20 pm", "z2_jog", "Keep it easy: tomorrow is the long match. If your legs feel heavy from Thursday, walk instead.")] },
      { id: "fri_gym_c", label: "Make-up: short Gym C", blurb: "For a week when Thursday was missed: lateral jumps, sprints and the speed squat, no machines.", due: ["sprint", "jumps"],
        sessions: [lite("fri_gym_c", "Short Gym C (moved from Thursday): jumps + sprints + speed squat", "4:30-5:15 pm", 45,
          "Thursday's key work, moved to the day before a match, so keep it short and fast. If your legs feel heavy, do two sets of each exercise and go home.",
          ["wu_lower", acc("line_hop"), acc("lateral_bound", "lat_a"), acc("sprint_accel", "sprint"), acc("speed_squat", "squat_thu")])] },
      { id: "fri_gym_b", label: "Make-up: Gym B", blurb: "For a week when Tuesday was missed: throws and upper-body machines.", due: ["upper"],
        sessions: [lite("fri_gym_b", "Gym B (moved from Tuesday): throws + upper-body machines", "4:30-5:40 pm", 70,
          "Tuesday's session, moved. You serve tomorrow, so keep two reps in hand on the pressing and pulling machines.",
          ["wu_upper", acc("mb_ohthrow"), acc("mb_slam", "mb_b"), acc("mb_scoop"), acc("machine_chest_press"), acc("pulldown"), acc("cable_row"), acc("machine_shoulder_press"), acc("lateral_cable"), acc("er_9090"), acc("cable_wrist_ext")])] }
    ],
    sat: [
      { id: "sat_std", label: "Long match", blurb: "The plan as written.", sessions: [std.sat[0]] },
      { id: "sat_practice", label: "No opponent: ball machine + serves and returns", blurb: "An hour on the ball machine, then serves and returns.",
        sessions: [tennis("sat_practice", "Tennis: ball machine + serves and returns", "9:00-11:00 am", 120,
          "A stand-in for a Saturday with no match: groove one pattern at a time on the machine, then serve and return to targets.", ["t_ball_machine", "t_serve_return"], CLUB)] },
      { id: "sat_jog", label: "No tennis: easy jog, 30 min", blurb: "For a Saturday away from the courts.",
        sessions: [jog("sat_jog", "9:00-9:30 am", "z2_jog_long", "Thirty easy minutes at a pace you could talk at. There is a match tomorrow, so finish feeling fresh.", "Easy jog, 30 min")] }
    ],
    sun: [
      { id: "sun_std", label: "Third match", blurb: "The plan as written.", sessions: [std.sun[0]] },
      { id: "sun_light", label: "Light hit (60 min)", blurb: "Returns, patterns and easy serving after a hard Saturday.", light: true,
        sessions: [tennis("sun_light", "Tennis: light hit", "8:30-9:30 am", 60,
          "An easy hour in place of the third match: rhythm, returns and second serves, nothing at full effort.", ["t_serve_return"])] },
      { id: "sun_rest", label: "Rest (no tennis)", blurb: "A second rest day.", light: true,
        sessions: [{ id: "sun_rest", type: "rest", title: "Rest", location: "Anywhere", time: "Morning off", note: "A second rest day this week. The meal prep and the evening check-in keep their times.", items: [{ exId: "walk", note: "optional 20-30 min" }] }] }
    ]
  };
}
/* Options as the app reads them: sessions with item ids. An item that fills the same slot as one in the planned
   session keeps that item's id, so a set logged before a switch stays with its exercise. */
function buildDayOptions(layout) {
  const defs = optionDefs();
  const out = {};
  Object.keys(defs).forEach((d) => {
    const base = {};
    const stdIds = new Set(defs[d][0].sessions.map((x) => x.id));
    layout[d].forEach((x) => { if (stdIds.has(x.id)) x.items.forEach((it) => { base[it.rxKey || it.exId] = it.uid; }); });
    out[d] = defs[d].map((o, i) => {
      const used = new Set();
      const sessions = i === 0 ? clone(layout[d].filter((x) => stdIds.has(x.id))) : o.sessions.map((x) => {
        const same = layout[d].find((y) => y.id === x.id);
        if (same) return clone(same);
        const items = x.items.map((it) => {
          const y = typeof it === "string" ? { exId: it } : Object.assign({}, it);
          const key = y.rxKey || y.exId;
          let uid = base[key] || (d + "-x-" + key);
          for (let k = 2; used.has(uid); k++) uid = d + "-x-" + key + "-" + k;
          used.add(uid);
          const z = { exId: y.exId };
          if (y.rxKey) z.rxKey = y.rxKey;
          if (y.note) z.note = y.note;
          z.uid = uid;
          return z;
        });
        const z = { id: x.id, type: x.type, title: x.title, location: x.location, time: x.time, items };
        if (x.note) z.note = x.note;
        if (x.durationMin != null) z.durationMin = x.durationMin;
        return z;
      });
      const z = { id: o.id, label: o.label, blurb: o.blurb, sessions };
      if (o.light) z.light = true;
      if (o.due) z.due = o.due.slice();
      return z;
    });
  });
  return out;
}
/* What matters most, in order: the weights and weekly counts behind the recommended option. */
const PRIORITIES = [
  { id: "match", label: "match play", weight: 10, perWeek: 3 },
  { id: "squat", label: "the heavy squat", weight: 8, perWeek: 1 },
  { id: "jumps", label: "a jump session", weight: 7, perWeek: 2 },
  { id: "sprint", label: "sprints", weight: 6, perWeek: 1 },
  { id: "rest", label: "a rest day", weight: 6, perWeek: 1 },
  { id: "upper", label: "upper-body machines and throws", weight: 5, perWeek: 1 },
  { id: "gym", label: "machine strength work", weight: 4, perWeek: 3 },
  { id: "jog", label: "an easy jog", weight: 3, perWeek: 1 }
];

function testDays(n) {
  const d = defaultDays();
  d.mon[0] = monLift("Taper week: a light squat single and about half the usual jumps, then a few easy machine sets. Test day is Thursday.");
  d.tue = [tueLift("Taper week: a few fast throws and light machine work. Leave the gym feeling better than you arrived."), night.tue];
  d.thu = [{ id: "thu_test", type: "test", title: "Test day: jumps, throw, shuttle and a squat single", location: GYM, time: "4:30-5:45 pm", durationMin: 75,
    note: "Order: jump tests, the throw, the shuttle, then the squat. Rest fully between efforts; this is a measurement, not a workout. Log the power tests under Progress, Power tests. Squat: work up in 5-6 jumps to one single at RPE 9 (one more rep was there, no more) and stop; do not grind a true max. The load shown is what your current max predicts for RPE 9: go heavier if the last warm-up moves fast, lighter if it does not. Log the single here and tap Use as new e1RM. Serve speed is optional: measure it in the warm-up of your next match.",
    items: ["wu_lower", "pt_cmj", "pt_broad", "pt_mbrot", "pt_5105", acc("squat", "squat_test")] },
    Object.assign({}, night.thu, { items: [{ exId: "rec_foam", note: "quads, glutes, calves" }, { exId: "rec_boots", note: "25 min after the test" }, "rec_stretch_arm", "rec_winddown"] })];
  return d;
}
function transitionDays(last) {
  const d = defaultDays();
  d.mon = [{ id: "mon_light", type: "lift", title: "Light gym session (optional)", location: GYM, time: "4:30-5:30 pm", durationMin: 60,
    items: ["wu_lower", acc("pogo"), acc("box_jump", "jump_b"), acc("lateral_bound", "lat_a"), acc("squat", "squat_mon"), acc("seated_leg_curl"), acc("calf_stand"), acc("pallof")] },
    Object.assign({}, night.mon, { note: "Light week: keep the routine short after a light session.", items: [{ exId: "rec_foam", note: "quads, adductors, glutes, calves" }, { exId: "rec_gun", note: "hamstrings and calves, 2.5 min each" }, { exId: "rec_boots", note: "optional, 20 min" }, "rec_stretch_arm", "rec_winddown"] })];
  d.tue = [{ id: "tue_rest", type: "rest", title: "Rest", location: "Anywhere", time: "-", items: [{ exId: "walk", note: "optional" }] }, night.tue];
  d.wed = [match("wed", "Tennis: social play", "6:00-7:30 pm", 90, "Light week: social doubles, the club clinic or a fun set.", "t_social"), night.wed];
  d.thu = [{ id: "thu_light", type: "lift", title: "Light upper-body session (optional)", location: GYM, time: "4:30-5:30 pm", durationMin: 60,
    items: ["wu_upper", acc("machine_chest_press"), acc("pulldown"), acc("machine_row"), acc("lateral_cable"), acc("er_9090"), acc("face_pull")] },
    Object.assign({}, night.thu, { items: [{ exId: "rec_foam", note: "glutes, lats, upper back" }, { exId: "rec_lacrosse", note: "feet, side of the hip" }, { exId: "rec_boots", note: "optional, 20 min" }, "rec_stretch_arm", "rec_winddown"] })];
  d.sat = [match("sat", "Tennis: play for fun", "9:00-11:00 am", 120, null), night.sat];
  d.sun = [match("sun", "Tennis: fun play or retest", "8:30-10:00 am", 90, null),
    last ? null : prep,
    { id: "sun_plan", type: "life", title: last ? "Review the year" : "Review the cycle and set up the next one", location: "Home", time: "4:00-4:30 pm", durationMin: 30,
      items: [{ exId: "rec_review", note: last ? "compare the three test days, your bodyweight trend and your tennis stats; write down what to keep for next year" : "compare your power tests, bodyweight trend and tennis stats; enter your new squat max in More before Monday" }] },
    { id: "sun_night_end", type: "recovery", title: "Wind-down", location: "Home", time: "8:30-9:00 pm", durationMin: 30,
      items: [{ exId: "rec_pvc", note: "5 min" }, "rec_stretch_arm", { exId: "rec_winddown", note: last ? "program complete" : "cycle complete" }] }].filter(Boolean);
  return d;
}

/* ------------------------------------------------------------------ warm-ups */
function buildWarmups(base) {
  const w = clone(base);
  w.sprint.when = "Before a sprint session away from the gym warm-up (the court-speed options)";
  w.sprint.steps.forEach((s) => { if (s.id === "bike") { s.name = "Easy jog or bike"; s.cue = "Easy pace (RPE 3-4) until you feel warm."; } });
  w.lower.when = "Before Gym A (Mon), Gym C (Thu) and test day";
  w.lower.steps.forEach((s) => { if (s.id === "ramp") s.cue = "Work up to today's first squat weight in 3-5 jumps, cutting reps as the weight rises. The squat's cue lists the jumps."; });
  /* A few low hops prime the jumps that open the session. */
  const at = w.lower.steps.findIndex((s) => s.id === "ramp");
  w.lower.steps.splice(at, 0, { id: "primehops", phase: "Prime", name: "Low hops and two easy jumps", type: "reps", dose: "10 hops + 2 jumps", cue: "Ten small ankle hops in place, then two jumps at about 70% with a quiet landing. They prepare the tendons for the first jump set.", quick: true, perSide: false, reps: 12, tempo: 1.5 });
  w.upper.when = "Before Gym B (Tue)";
  w.upper.steps.forEach((s) => { if (s.id === "ramp") { s.name = "Ramp-up throws and sets"; s.dose = "2-3 easy sets"; s.cue = "Two easy med-ball throws at about 70% before the first throw set, and one light set before the first machine."; } });
  w.tennis.when = "Before every match (Wed, Sat, Sun)";
  return w;
}

/* ------------------------------------------------------------------ SPEC */
export function buildSpec(base) {
  const S = clone(base);
  const weeks = buildWeeks(base.weeks);
  S.meta = { title: "Court & Spring", subtitle: "40-week tennis + plyometric plan in three cycles", start: "2026-12-28", end: "2027-10-03", weeks: 40, generated: "2026-12-26", units: "lb" };
  S.athlete.e1rm = { squat: base.athlete.e1rm.squat };
  S.athlete.goals = { squat: base.athlete.goals.squat };
  S.loadModel.variantFactors = { pause_squat: 0.9 };
  S.countingRules = {
    fractional: "Each working set counts 1.0 for primary muscles and 0.5 for secondary muscles.",
    effort: "Sets planned at RPE 6 or below (speed squats, technique, deload) count half.",
    power: "Jumps, sprints and med-ball throws count toward the power targets, not muscle sets; jumps also add to the jump-contact total. Each sprint is logged as one set.",
    contacts: "Jump contacts are landings: sets x reps, doubled for reps written per side or per leg. Tennis itself adds many more that are not counted.",
    notCounted: "Warm-ups, tennis, conditioning and recovery items do not add muscle sets."
  };
  const M = {
    chest: [4, 10], front_delts: [3, 8], side_delts: [4, 10], rear_delts: [5, 12], rotator_cuff: [4, 8], upper_back: [6, 12],
    upper_traps: [0, 6], lats: [4, 10], biceps: [4, 10], triceps: [4, 10], forearms: [2, 6], abs: [4, 10], obliques: [4, 8],
    lower_back: [4, 10], glutes: [8, 16], glute_med: [2, 8], quads: [8, 14], hamstrings: [5, 10], adductors: [4, 10], calves: [4, 10], tibialis: [0, 6]
  };
  S.muscles = base.muscles.map((m) => Object.assign({}, m, { min: M[m.id][0], max: M[m.id][1], optional: m.id === "upper_traps" || m.id === "tibialis" }));
  S.muscles.forEach((m) => { if (m.optional) { m.min = Math.max(m.min, 2); } });
  S.powerTargets = [
    { id: "power_lower", label: "Vertical jumps and landings", min: 6, max: 12 },
    { id: "power_lat", label: "Lateral and reactive jumps", min: 6, max: 12 },
    { id: "power_sprint", label: "Sprints (sets of one sprint)", min: 3, max: 10 },
    { id: "power_rot", label: "Rotational med-ball throws", min: 4, max: 8 },
    { id: "power_upper", label: "Overhead and chest throws", min: 4, max: 8 }
  ];
  S.conditioningTargets = { tennisMin: 300, hiitSessions: [0, 1], z2Min: [20, 60], restDaysMin: 1, recoveryMinPerWeek: [120, 330], jumpContacts: [80, 140] };
  S.warmupRoutines = buildWarmups(base.warmupRoutines);
  S.library = buildLibrary(base.library);
  /* The warm-up items' cues list their steps. */
  S.library.forEach((e) => {
    if (e.type === "warmup" && e.routine && S.warmupRoutines[e.routine]) {
      const R = S.warmupRoutines[e.routine];
      e.cue = "Guided routine, about " + R.minutes + " min (quick version about " + R.quickMinutes + " min): " + R.steps.map((s) => s.name).join("; ") + ". " + S.warmupPolicy;
    }
  });
  S.repSchemes = base.repSchemes.map((r) => {
    const x = clone(r);
    if (x.id === "rs_peak") x.use = "Heavy squat single (block 3).";
    if (x.id === "rs_strength") x.use = "The squat and its close variants.";
    if (x.id === "rs_str_hyp") x.use = "The bigger machine lifts: chest press, rows, leg press, hip thrust.";
    if (x.id === "rs_hyp") x.use = "Most machine and cable work.";
    if (x.id === "rs_speed") { x.label = "Speed 2-3 @ 60-75%"; x.reps = "2-3"; x.use = "Speed squats: fast bar, far from failure; counts as half-sets."; }
    return x;
  });
  S.blocks = clone(BLOCKS);
  S.cycles = clone(CYCLES);
  S.weeks = weeks;
  S.mainRx = buildMainRx(weeks);
  S.accRx = clone(ACC);
  S.tennisRx = clone(TENNIS);
  /* Intervals are optional here: three matches a week already carry the conditioning. No session has them by
     default; these lines serve an interval session the user adds. */
  S.hiitRx = {
    W1: { minutes: 15, protocol: "Optional. Bike: 3 x 2 min at RPE 8 / 2 min easy, after a 3-min warm-up. Three matches a week already cover most of your conditioning." },
    B1: { minutes: 18, protocol: "Optional. Bike: 4 x 2 min at RPE 8 / 2 min easy. Skip it when your legs are heavy from matches." },
    D: { minutes: 20, protocol: "No intervals this week: 20 min of easy zone-2 bike instead, or nothing." },
    B2: { minutes: 15, protocol: "Optional. Bike: 2 sets of 8 x 15 s hard / 15 s easy, 3 min easy between sets." },
    B3: { minutes: 15, protocol: "Optional. Bike: 2 sets of 6 x 6 s all-out / 24 s easy, 3 min easy between sets. Bike only: this block's jumps and the matches already load the legs." },
    T: null,
    TR: { minutes: 15, protocol: "Optional: any short interval set you enjoy." },
    "S:B1": { minutes: 12, protocol: "League season: bike 3 x 1 min hard / 2 min easy, and only in a week with fewer than three matches." },
    "S:B2": null,
    "S:B3": null
  };
  S.layouts = { default: makeLayout(defaultDays()) };
  weeks.forEach((w) => {
    if (w.block === "T") S.layouts[String(w.n)] = makeLayout(testDays(w.n));
    if (w.block === "TR") S.layouts[String(w.n)] = makeLayout(transitionDays(w.n === 40));
  });
  S.checks = base.checks.map((c) => {
    const x = clone(c);
    if (x.id === "heavy_lower_before_match") { x.rule = "A heavy squat (not a deload or speed session) is scheduled the day before, or the same day as, a match."; x.message = "Heavy squatting within about 24 h of a match: legs will be heavy and movement quality drops. Keep at least one day between them."; }
    if (x.id === "tennis_short") { x.rule = "Planned tennis minutes below 300."; x.message = "Tennis below your three-match, 5 h weekly plan."; }
    if (x.id === "ice_after_lift") x.rule = "An ice item sits on a day with a lower-body gym session (one that includes squats or leg machines).";
    if (x.id === "lower_consecutive") { x.rule = "Lower-body gym sessions on consecutive days."; x.message = "Back-to-back lower-body days. Leave 48-72 h between jump sessions if you can."; }
    return x;
  });
  S.dayOptions = buildDayOptions(S.layouts.default);
  S.priorities = clone(PRIORITIES);
  delete S.testDay;
  S.testDays = [];
  S.powerTestWeeks = weeks.filter((w) => w.block === "T").map((w) => ({ week: w.n, cycle: w.cycle, date: w.start.slice(0, 8) + String(Number(w.start.slice(8)) + 3).padStart(2, "0") }));
  S.dailyTimeline.workday.forEach((r) => {
    if (r.time === "4:30 pm") r.what = "Gym on Mon, Tue and Thu (Wednesday: match 6:00-7:30 pm; Friday: rest)";
  });
  S.dailyTimeline.saturday = [
    { time: "7:00 am", what: "Protein coffee + match-day carbs (2 h before play)" },
    { time: "9:00-11:00 am", what: "Match play" },
    { time: "11:30 am", what: "Lunch" },
    { time: "Afternoon", what: "Free: no gym on match days" },
    { time: "5:00 pm", what: "Dinner" },
    { time: "8:00 pm", what: "Night recovery" },
    { time: "9:30-10:00 pm", what: "Lights out" }
  ];
  S.dailyTimeline.sunday = [
    { time: "7:00 am", what: "Protein coffee and a small snack" },
    { time: "8:30-10:00 am", what: "Match play" },
    { time: "10:30 am", what: "Groceries" },
    { time: "1:00-3:30 pm", what: "Dinner prep (the cook ends about 2:40-3:00 pm)" },
    { time: "8:00 pm", what: "Weekly check-in" },
    { time: "9:30 pm", what: "Lights out" }
  ];
  S.sleepRules = base.sleepRules.map((t) => t
    .replace("7:00 am Saturday, 7:30 am Sunday", "7:00 am on Saturday and Sunday")
    .replace("Before Saturday tennis or a meet,", "Before a weekend match,"));
  return S;
}
