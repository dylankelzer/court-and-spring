/* Court & Spring: references, rationale, tennis guide, roadmap and the meal plan's wording, built from the
   Court & Barbell data. */

const clone = (v) => JSON.parse(JSON.stringify(v));
const doi = (d) => "https://doi.org/" + d;

/* ------------------------------------------------------------------ new references */
export const NEW_REFS = [
  { key: "Haugen2023", cite: "Haugen et al., 2023", topic: "Training design",
    apa: "Haugen, M. E., Vårvik, F. T., Larsen, S., Haugen, A. S., van den Tillaar, R., & Bjørnsen, T. (2023). Effect of free-weight vs. machine-based strength training on maximal strength, hypertrophy and jump performance – a systematic review and meta-analysis. *BMC Sports Science, Medicine and Rehabilitation, 15*, Article 103.",
    doi: doi("10.1186/s13102-023-00713-4"), url: doi("10.1186/s13102-023-00713-4"),
    finding: "In 13 studies (1,016 participants), strength gains were specific to the equipment tested (free-weight tests favoured free-weight training, SMD −0.21); machines and free weights did not differ for hypertrophy (SMD −0.06) or countermovement-jump height (SMD −0.21, 95% CI −0.60 to 0.18)." },
  { key: "Suchomel2016", cite: "Suchomel et al., 2016", topic: "Training design",
    apa: "Suchomel, T. J., Nimphius, S., & Stone, M. H. (2016). The importance of muscular strength in athletic performance. *Sports Medicine, 46*(10), 1419–1449.",
    doi: doi("10.1007/s40279-016-0486-0"), url: doi("10.1007/s40279-016-0486-0"),
    finding: "Review: greater muscular strength is associated with better force-time characteristics, jumping, sprinting and change of direction, and with lower injury rates." },
  { key: "SaezDeVillarreal2009", cite: "Sáez-Sáez de Villarreal et al., 2009", topic: "Plyometrics",
    apa: "Sáez-Sáez de Villarreal, E., Kellis, E., Kraemer, W. J., & Izquierdo, M. (2009). Determining variables of plyometric training for improving vertical jump height performance: A meta-analysis. *Journal of Strength and Conditioning Research, 23*(2), 495–506.",
    doi: doi("10.1519/JSC.0b013e318196b7c6"), url: "https://pubmed.ncbi.nlm.nih.gov/19197203/",
    finding: "In 56 studies (225 effect sizes), jump gains were larger with programs longer than 10 weeks, more than 20 sessions and more than 50 jumps a session; combining squat, countermovement and drop jumps beat a single jump type, and added weight gave no extra benefit." },
  { key: "SaezDeVillarreal2008", cite: "de Villarreal et al., 2008", topic: "Plyometrics",
    apa: "de Villarreal, E. S., González-Badillo, J. J., & Izquierdo, M. (2008). Low and moderate plyometric training frequency produces greater jumping and sprinting gains compared with high frequency. *Journal of Strength and Conditioning Research, 22*(3), 715–725.",
    doi: doi("10.1519/JSC.0b013e318163eade"), url: doi("10.1519/JSC.0b013e318163eade"),
    finding: "In 42 students doing drop jumps for 7 weeks, 2 days a week (840 jumps) gave jump, sprint and strength gains similar to 4 days a week (1,680 jumps), with more gain per jump." },
  { key: "SaezDeVillarreal2010", cite: "Sáez-Sáez de Villarreal et al., 2010", topic: "Plyometrics",
    apa: "Sáez-Sáez de Villarreal, E., Requena, B., & Newton, R. U. (2010). Does plyometric training improve strength performance? A meta-analysis. *Journal of Science and Medicine in Sport, 13*(5), 513–522.",
    doi: doi("10.1016/j.jsams.2009.08.005"), url: doi("10.1016/j.jsams.2009.08.005"),
    finding: "In 15 studies (31 effect sizes), plyometric training improved maximal strength; combining plyometrics with weight training worked best, with more than 15 sessions and more than 40 jumps a session." },
  { key: "Markovic2007", cite: "Markovic, 2007", topic: "Plyometrics",
    apa: "Markovic, G. (2007). Does plyometric training improve vertical jump height? A meta-analytical review. *British Journal of Sports Medicine, 41*(6), 349–355.",
    doi: doi("10.1136/bjsm.2007.035113"), url: doi("10.1136/bjsm.2007.035113"),
    finding: "In 26 studies, plyometric training raised jump height: squat jump 4.7%, countermovement jump 8.7%, countermovement jump with arm swing 7.5% and drop jump 4.7%." },
  { key: "Asadi2016", cite: "Asadi et al., 2016", topic: "Plyometrics",
    apa: "Asadi, A., Arazi, H., Young, W. B., & Sáez de Villarreal, E. (2016). The effects of plyometric training on change-of-direction ability: A meta-analysis. *International Journal of Sports Physiology and Performance, 11*(5), 563–573.",
    doi: doi("10.1123/ijspp.2015-0694"), url: doi("10.1123/ijspp.2015-0694"),
    finding: "In 24 studies (46 effect sizes), plyometric training improved change-of-direction ability; about 7 weeks, 2 sessions a week, around 100 jumps a session, 72 h between sessions and mixed jump types tended to work best." },
  { key: "Davies2015", cite: "Davies et al., 2015", topic: "Plyometrics",
    apa: "Davies, G., Riemann, B. L., & Manske, R. (2015). Current concepts of plyometric exercise. *International Journal of Sports Physical Therapy, 10*(6), 760–786.",
    doi: "", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4637913/",
    finding: "Clinical commentary: 48–72 h between plyometric sessions; volume counted in foot contacts (beginners 80–100, intermediate 100–120, advanced 120–140 a session); progress from low to high intensity and from two legs to one, on a strength base (a squat of 1.5–2.5 × body mass is among the listed criteria)." },
  { key: "PotachChu2016", cite: "Potach & Chu, 2016", topic: "Plyometrics",
    apa: "Potach, D. H., & Chu, D. A. (2016). Program design and technique for plyometric training. In G. G. Haff & N. T. Triplett (Eds.), *Essentials of strength training and conditioning* (4th ed., pp. 471–520). Human Kinetics.",
    doi: "", url: "https://us.humankinetics.com/products/essentials-of-strength-training-and-conditioning-4th-edition",
    finding: "Textbook chapter: 80–100, 100–120 and 120–140 foot contacts a session for beginner, intermediate and advanced athletes; 2–3 days between sessions; athletes over 220 lb should not do depth jumps from above 18 in; a squat of 1.5 × body weight before lower-body plyometrics. These figures were taken from summaries of the chapter, and the page range was not checked against the book." },
  { key: "Behringer2013", cite: "Behringer et al., 2013", topic: "Tennis",
    apa: "Behringer, M., Neuerburg, S., Matthews, M., & Mester, J. (2013). Effects of two different resistance-training programs on mean tennis-serve velocity in adolescents. *Pediatric Exercise Science, 25*(3), 370–384.",
    doi: doi("10.1123/pes.25.3.370"), url: doi("10.1123/pes.25.3.370"),
    finding: "In 36 male junior players training twice a week for 8 weeks, a plyometric program raised mean serve velocity by 3.78% over controls; a machine-based program's 1.18% was not significant. Serve precision did not change." },
  { key: "Genevois2013", cite: "Genevois et al., 2013", topic: "Tennis",
    apa: "Genevois, C., Frican, B., Creveaux, T., Hautier, C., & Rogowski, I. (2013). Effects of two training protocols on the forehand drive performance in tennis. *Journal of Strength and Conditioning Research, 27*(3), 677–682.",
    doi: "", url: "https://journals.lww.com/nsca-jscr/Abstract/2013/03000/Effects_of_Two_Training_Protocols_on_the_Forehand.17.aspx",
    finding: "In 44 adult players, 6 weeks of forehand-pattern throws with a handled medicine ball raised forehand ball speed by about 11% (about 5% with an overweight racket); accuracy tended to fall in the medicine-ball group." },
  { key: "Uzu2009", cite: "Uzu et al., 2009", topic: "Tennis",
    apa: "Uzu, R., Shinya, M., & Oda, S. (2009). A split-step shortens the time to perform a choice reaction step-and-reach movement in a simulated tennis task. *Journal of Sports Sciences, 27*(12), 1233–1240.",
    doi: doi("10.1080/02640410903233222"), url: doi("10.1080/02640410903233222"),
    finding: "Ten collegiate players reached the target in 764 ± 106 ms with a split-step and 868 ± 63 ms without one." },
  { key: "FernandezFernandez2014", cite: "Fernandez-Fernandez et al., 2014", topic: "Tennis",
    apa: "Fernandez-Fernandez, J., Ulbricht, A., & Ferrauti, A. (2014). Fitness testing of tennis players: How valuable is it? *British Journal of Sports Medicine, 48*(Suppl 1), i22–i31.",
    doi: doi("10.1136/bjsports-2013-093152"), url: doi("10.1136/bjsports-2013-093152"),
    finding: "Review of tennis test batteries (countermovement jump, 5–20 m sprints, a change-of-direction run, medicine-ball throws, radar serve velocity), repeated through the year (twice a year in the German federation) to build each player's profile; serve velocity was the most stable on-court measure." },
  { key: "Haugen2019", cite: "Haugen et al., 2019", topic: "Sprints and running",
    apa: "Haugen, T., Seiler, S., Sandbakk, Ø., & Tønnessen, E. (2019). The training and development of elite sprint performance: An integration of scientific and best practice literature. *Sports Medicine - Open, 5*, Article 44.",
    doi: doi("10.1186/s40798-019-0221-0"), url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6872694/",
    finding: "Review of sprint training in trained sprinters: acceleration work is 10–50 m sprints at more than 98% effort with 2–7 min of recovery, 100–300 m a session and about 48 h before the next high-intensity session; intensity and repetitions should be introduced gradually early in a program." },
  { key: "Rumpf2016", cite: "Rumpf et al., 2016", topic: "Sprints and running",
    apa: "Rumpf, M. C., Lockie, R. G., Cronin, J. B., & Jalilvand, F. (2016). Effect of different sprint training methods on sprint performance over various distances: A brief review. *Journal of Strength and Conditioning Research, 30*(6), 1767–1785.",
    doi: doi("10.1519/JSC.0000000000001245"), url: doi("10.1519/JSC.0000000000001245"),
    finding: "In 48 studies (1,485 athletes), sprint training itself had a moderate effect on sprint times overall (effect size 1.00, about 3.2% faster); combined sprint, strength and jump training had its largest effect over the first 10 m (effect size 0.59, about 2.8% faster)." },
  { key: "FernandezFernandez2015", cite: "Fernandez-Fernandez et al., 2015", topic: "Sprints and running",
    apa: "Fernandez-Fernandez, J., Sanz-Rivas, D., Kovacs, M. S., & Moya, M. (2015). In-season effect of a combined repeated sprint and explosive strength training program on elite junior tennis players. *Journal of Strength and Conditioning Research, 29*(2), 351–357.",
    doi: "", url: "https://pubmed.ncbi.nlm.nih.gov/25436636/",
    finding: "Eight internationally ranked junior players added jumps and repeated 15–20 m shuttle sprints twice a week for 8 weeks in season: 10-m sprint time improved from 1.84 s to 1.79 s and jump height from 41.7 cm to 42.6 cm, and repeated-sprint times improved; maximal aerobic performance did not change." },
  { key: "MendezVillanueva2007", cite: "Mendez-Villanueva et al., 2007", topic: "Tennis",
    apa: "Mendez-Villanueva, A., Fernandez-Fernandez, J., & Bishop, D. (2007). Exercise-induced homeostatic perturbations provoked by singles tennis match play with reference to development of fatigue. *British Journal of Sports Medicine, 41*(11), 717–722.",
    doi: doi("10.1136/bjsm.2007.037259"), url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2465283/",
    finding: "Review: players run about 3 m per shot and 8–12 m per point, with about four changes of direction per rally; about 80% of strokes are played within 2.5 m of the ready position and about 10% with 2.5–4.5 m of movement." },
  { key: "TomlinWenger2001", cite: "Tomlin & Wenger, 2001", topic: "Sprints and running",
    apa: "Tomlin, D. L., & Wenger, H. A. (2001). The relationship between aerobic fitness and recovery from high intensity intermittent exercise. *Sports Medicine, 31*(1), 1–11.",
    doi: doi("10.2165/00007256-200131010-00001"), url: doi("10.2165/00007256-200131010-00001"),
    finding: "Review: aerobic fitness enhances recovery from high-intensity intermittent exercise, through a larger aerobic contribution, lactate removal and faster phosphocreatine regeneration; the lactate findings are mixed." }
];

/* ------------------------------------------------------------------ rationale */
const R_NEW = {
  week: { topic: "How the week is built", refs: ["Davies2015", "SaezDeVillarreal2008", "Schumann2022", "Robineau2016"],
    text: "Three gym sessions and three matches fit around a 7:00–4:00 job: gym on Monday, Tuesday and Thursday after work, matches on Wednesday evening and on Saturday and Sunday mornings, and Friday off. Lower-body jumping happens twice a week, on Monday and Thursday. That leaves the 48–72 h between plyometric sessions that clinical guidance recommends (Davies et al., 2015), and two sessions a week produced jump, sprint and strength gains similar to four sessions a week with half as many jumps (de Villarreal et al., 2008). Tuesday is upper body and throws only, so the legs rest between Monday's heavy squat and Wednesday's match, and Thursday's session is kept light and fast because Saturday's match is two days later. No gym session shares a day with a match. The week's short sprints sit in Thursday's session and its one easy jog follows Tuesday's upper-body work; the entries on sprints and on conditioning give the reasons. In a meta-analysis of 43 studies, adding aerobic training did not reduce gains in maximal strength or muscle size; it reduced explosive-strength gains, and only when both happened in the same session (Schumann et al., 2022). Tennis was not studied, so the plan assumes it behaves like other aerobic work. Strength gains were lowest with back-to-back sessions and similar with 6-h or 24-h gaps (Robineau et al., 2016)." },
  counter: { topic: "How the counters work", refs: ["Pelland2026", "Schoenfeld2017", "Davies2015"],
    text: "Each working set counts 1.0 toward its primary muscles and 0.5 toward secondary muscles. This fractional method fit strength and hypertrophy outcomes better than counting only direct sets or counting every set in full, in a meta-regression of 67 studies (Pelland et al., 2026). Growth rises with weekly sets, with diminishing returns (Pelland et al., 2026; Schoenfeld et al., 2017). The target bands (for example, 8–14 weekly sets for quads and 4–10 for chest) are modest on purpose: they are practical ranges for someone whose main sport is three matches a week, planning choices rather than thresholds from the literature. Speed squats and deload sets planned at RPE 6 or below count half. Jumps and throws count toward separate power targets, and every landing adds to the week's jump contacts: sets × reps, doubled when the reps are written per side. Foot contacts are the usual measure of plyometric volume (Davies et al., 2015)." },
  frequency: { topic: "Training frequency", refs: ["Schoenfeld2019", "Grgic2018", "Cuthbert2021", "Pelland2026"],
    text: "The squat is trained twice a week, heavy on Monday and light and fast on Thursday, and most upper-body muscles get their main work on Tuesday and a short second dose on Thursday. With weekly volume equated, frequency has little effect on hypertrophy (Schoenfeld et al., 2019) or strength (Grgic et al., 2018), and well-trained lifters showed no clear frequency effect over 6–12 weeks (Cuthbert et al., 2021). In the most recent meta-regression, strength rose with frequency, with the largest step from one to two sessions a week (Pelland et al., 2026). Here frequency mainly spreads the work into three sessions short enough to fit after work, and gives the one technical lift a second weekly practice." },
  periodization: { topic: "Blocks, deloads and the taper", refs: ["Rogerson2024", "Bell2023", "SaezDeVillarreal2009", "Travis2020"],
    text: "Each cycle moves from landing and loading (stuck landings, low hops, more sets at moderate effort) to strength and jump (heavier squat top sets, maximal jumps) to reactive power (heavy singles, short-contact jumps), with a deload after each of the first two blocks: weeks 5 and 9 in cycle 1, 18 and 22 in cycle 2, and 31 and 36 in cycle 3. Competitive strength and physique athletes deload about every 5–6 weeks for about a week, mostly by cutting sets, load and effort (Rogerson et al., 2024), and coaches agree a deload should at least cut volume (Bell et al., 2023). Each cycle lasts 13 or 14 weeks, so the jump work passes the 10 weeks and 20 sessions above which a meta-analysis of 56 studies found larger jump gains (Sáez-Sáez de Villarreal et al., 2009). The second-to-last week of each cycle (weeks 12, 25 and 39) is a one-week taper: squat volume falls by about half and machine volume by more, the last squat single comes on Monday, and the tests follow on Thursday. The taper borrows its ranges from recommendations written for powerlifters (Travis et al., 2020); no taper study exists for a recreational tennis player's jump tests." },
  annual: { topic: "The year in three cycles", refs: ["Rogerson2024", "Helms2018", "Markovic2007", "SaezDeVillarreal2009", "FernandezFernandez2014"],
    text: "The plan runs 40 weeks as three cycles that follow the seasons: cycle 1 (weeks 1–13, Dec 28, 2026–Mar 28, 2027), cycle 2 (weeks 14–26, Mar 29–Jun 27, the league season) and cycle 3 (weeks 27–40, Jun 28–Oct 3, 2027). Each starts with a calibration week at RPE 7 or below, builds through three blocks with two deloads, and ends with a taper, a test day on a Thursday (Mar 18, Jun 17 and Sep 23) and a light transition week; cycle 3 adds one extra top-set week. The weekly routine and the deload rhythm of about one week in five never change (Rogerson et al., 2024). After each test you enter the new squat max, and the next cycle's loads recompute from it. RPE targets already adjust the weight on the day (Helms et al., 2018), but a test every cycle keeps the printed starting loads honest. For the jumps, pooled trials give a sense of scale: plyometric training raised countermovement-jump height by about 7–9% (Markovic, 2007), with larger effects in programs longer than 10 weeks (Sáez-Sáez de Villarreal et al., 2009). Repeating a test battery through the year, twice a year in the German federation's program, is also how tennis federations build a player's physical profile (Fernandez-Fernandez et al., 2014)." },
  inseason: { topic: "Training through the league season", refs: ["Spiering2021", "Bickel2011", "Ronnestad2011", "USTAPNW2026"],
    text: "Cycle 2 (weeks 14–26) overlaps the local season of the Southern Oregon league (March 5–June 20, 2027; USTA Pacific Northwest, 2026), so Saturday's match becomes the week's priority and gym work shifts toward maintenance. Squat top sets and their RPE targets stay; straight, back-off and speed sets drop by one; most machine exercises lose a set; and jump contacts fall by a fifth to a third, because league matches supply plenty of hard stops and starts. The shoulder, elbow and trunk work (external rotations, face pulls, wrist extensions and Pallof presses) stays at full dose. Heavy, reduced-volume training holds strength well: strength and muscle size were maintained for up to 32 weeks with one session and one set per exercise a week, as long as loads stayed heavy (Spiering et al., 2021); young adults kept their muscle growth for 32 weeks on one-third or even one-ninth of their training volume (Bickel et al., 2011); and in professional footballers, one session a week held strength and sprint speed through 12 in-season weeks, while one every other week did not (Rønnestad et al., 2011). Three lighter sessions a week is therefore a cautious choice. League play begins on March 5, during the last weeks of cycle 1: in a week with a league match there, drop one set from each machine exercise yourself. If matches pile up, drop machine work first, keep Monday's squat and Thursday's jumps, and expect to hold, rather than raise, your numbers at the June test." },
  progress: { topic: "How fast strength and power grow", refs: ["Latella2022", "Latella2024", "Ferrari2025", "Suchomel2016", "SaezDeVillarreal2010", "Markovic2007"],
    text: "Meet records from thousands of powerlifters set the ceiling for the squat: early in a lifting career it rose about 20–25 kg a year (Latella et al., 2022). Gains then shrink: drug-tested lifters improved about 7.5–12.5% in their first year of competing and up to about 20% after 10 years (Latella et al., 2024), falling to about 0.3% a year by year 10 (Ferrari et al., 2025). Those lifters trained the squat as their sport. This plan squats heavy once a week beside three matches, so expect the low end of that range or less, and a 500-lb squat no sooner than two to three years away. That is acceptable, because here the squat serves the court: greater strength goes with better jumping, sprinting and change of direction (Suchomel et al., 2016), and plyometric training itself improved maximal strength in a meta-analysis of 15 studies, most of all when combined with weights (Sáez-Sáez de Villarreal et al., 2010). For the jump, pooled trials found gains of about 5–9% in jump height from plyometric programs (Markovic, 2007); on a 20-in jump that is 1–2 in." },
  tennis_fitness: { topic: "Conditioning: matches first, one easy jog", refs: ["Kovacs2007", "FernandezFernandez2009", "Herrmann2024", "Piercy2018", "TomlinWenger2001", "Wilson2012", "Schumann2022", "Murlasits2018"],
    text: "Tennis is intermittent: points usually last under 10 s, with work-to-rest ratios around 1:3 to 1:5 (Kovacs, 2007), and only about 20–30% of match time is spent playing points (Fernandez-Fernandez et al., 2009). Three matches a week already supply that pattern at match intensity, so the plan has no separate interval session. Tennis costs 5–8 METs (Herrmann et al., 2024), so 5 h a week meets the aerobic guideline of 150–300 min of moderate or 75–150 min of vigorous activity, or an equivalent mix (Piercy et al., 2018). The one planned run is a 20-min easy jog after Tuesday's gym session, at a pace you can talk at. A steady jog does not copy the stop-and-start pattern of a match; its purpose is general aerobic fitness, which helps recovery between repeated hard efforts (Tomlin & Wenger, 2001). It is kept small and placed with care, because running is the endurance work most likely to hold back power: in a meta-analysis of concurrent training, power gains were the most affected, and running interfered more than cycling (Wilson et al., 2012). In a later meta-analysis of 43 studies, aerobic training reduced explosive-strength gains (standardized mean difference −0.28), and mainly when it shared a session with the strength work (Schumann et al., 2022); when the two do share a session, lifting first gave slightly larger lower-body strength gains (Murlasits et al., 2018). So the jog is short, easy and once a week, it comes after the gym work, and it sits on the one gym day with no jumps and no squats. Friday's options can move it or add a second one, and the bike and the incline walk are its swaps if shins or knees complain. The time-on-feet figures and the 20–60 min weekly band are planning choices, not thresholds from a trial. Interval sessions stay in the library as optional extras for a week with a cancelled match." },
  power: { topic: "Jumps and throws for the serve and movement", refs: ["Deng2022", "Zhou2025", "Salonikidis2008", "Behringer2013", "FernandezFernandez2016", "Genevois2013", "FernandezFernandez2013", "Uzu2009", "Reid2008"],
    text: "Jumps and medicine-ball throws open every gym session, while you are fresh, and they are the core of this plan rather than an add-on. In tennis players, plyometric and other neuromuscular training improved serve velocity, agility, sprint and power (Deng et al., 2022; Zhou et al., 2025), and in adult novices nine weeks of plyometrics improved lateral speed and reaction time (Salonikidis & Zafeiridis, 2008). In junior players, eight weeks of plyometric training raised mean serve velocity by about 3.8% over a control group, while a machine-based program's 1.2% was not significant (Behringer et al., 2013). In 12–13-year-old players, eight weeks of plyometric training improved jumps, sprints, agility, medicine-ball throw distance and serve velocity by 3–10% (Fernandez-Fernandez et al., 2016). Six weeks of forehand-pattern throws with a handled medicine ball raised forehand speed by about 11% in adult players, though accuracy tended to fall (Genevois et al., 2013), and a core, band and medicine-ball program raised junior players' serve speed by about 5% (Fernandez-Fernandez et al., 2013). Thursday's reactive drills are built around the split-step because it works: college players reached a target about 100 ms sooner with a split-step than without one (Uzu et al., 2009). Most of this evidence comes from young players, and tennis-specific training studies remain scarce (Reid & Schneiker, 2008)." },
  plyo_dose: { topic: "How much jumping", refs: ["SaezDeVillarreal2009", "Asadi2016", "SaezDeVillarreal2008", "Davies2015", "PotachChu2016"],
    text: "The jump-contact row counts landings. In a meta-analysis of 56 studies, jump gains were larger with programs longer than 10 weeks, more than 20 sessions and more than 50 jumps a session; combining squat jumps, countermovement jumps and drop jumps beat any single type, and added weight gave no extra benefit (Sáez-Sáez de Villarreal et al., 2009). For change of direction, a meta-analysis of 24 studies pointed the same way: about two sessions a week, around 100 jumps a session and 72 h between sessions tended to work best (Asadi et al., 2016). More is not better: two sessions a week matched four for jump, sprint and strength gains on half the jumps (de Villarreal et al., 2008). Standard guidance for beginners is 80–100 foot contacts a session with two to three days between sessions (Davies et al., 2015; Potach & Chu, 2016). This plan sits below that on purpose, at 40–70 contacts a session twice a week and a guide of 80–140 a week, because three matches add many uncounted split-steps, stops and push-offs; that margin is a planning choice, not a tested dose. Blocks change the kind of jump more than the count: stuck landings and box jumps first, then maximal squat and countermovement jumps, then low drop jumps and reactive starts." },
  landing: { topic: "Landing first, and jumping at 215 lb", refs: ["Davies2015", "PotachChu2016"],
    text: "Heavier athletes meet larger landing forces, so the plan earns its jumps in steps. Block 1 teaches the landing itself (snap-downs, box jumps that end on the box, lateral bounds held for 2 s) before block 2 asks for maximal jumps and block 3 for fast rebounds; progressing from low to high intensity and from two legs to one is the standard advice (Davies et al., 2015). The usual strength prerequisite for lower-body plyometrics is a squat of about 1.5 times body weight (Potach & Chu, 2016), and Davies et al. (2015) list 1.5–2.5 times among their criteria. A 405-lb squat at 215 lb is about 1.9 times, so the base is there. The same textbook advises that athletes over 220 lb should not do depth jumps from boxes higher than 18 in (Potach & Chu, 2016). At 215 lb you are close to that line, so drop jumps here use a 12-in box, appear only in block 3 and stay at 12–16 contacts a session. Jump on a surface with some give (rubber gym floor or turf, never concrete) and end a set when landings get loud or slow, because those are the signs the quality is gone. Sharp pain in a knee, shin or Achilles tendon during jumps is a reason to stop the session and see a clinician, not to push through." },
  sprints: { topic: "Short sprints, and why they are short", refs: ["MendezVillanueva2007", "Rumpf2016", "FernandezFernandez2015", "Haugen2019"],
    text: "Tennis rarely asks for a long run. In a review of singles match play, players ran about 3 m per shot and 8–12 m per point, with about four changes of direction per rally, and about 80% of strokes were played within 2.5 m of the ready position (Mendez-Villanueva et al., 2007). The sprint work therefore trains the first steps: 10–15 m accelerations from a staggered stance or a split-step, and 5-m out-and-back sprints with a hard stop, 30–75 m in all in Thursday's session. Sprinting is itself effective training for short sprints: in a review of 48 studies and 1,485 athletes, sprint training had a moderate effect on sprint times overall (about 3.2% faster), and combined sprint, strength and jump training had its largest effect over the first 10 m (about 2.8% faster; Rumpf et al., 2016). In eight internationally ranked junior tennis players, adding jumps and repeated shuttle sprints twice a week for eight weeks in season improved 10-m sprint time from 1.84 s to 1.79 s, along with jump height and repeated-sprint times (Fernandez-Fernandez et al., 2015). That study had eight players and tested a combined program, so it cannot say how much the sprints alone contributed. The dose rules come from sprint coaching practice: full recovery between efforts, about 48 h before the next high-intensity session, and a gradual introduction of intensity and repetitions early in a program (Haugen et al., 2019). That guidance was written for trained sprinters who cover 100–300 m of accelerations a session; the totals here are a deliberately small adaptation for a tennis player who also jumps, squats and plays three matches, not figures taken from a trial. Sprints follow the jumps on Thursday, after two build-up runs, and each sprint is logged as one set. The calibration and deload weeks cut the count, the test week replaces the sprints with the timed shuttle, and a tight hamstring ends the set." },
  options: { topic: "Day options and the recommended pick", refs: ["Suchomel2016", "Deng2022", "Rumpf2016", "FernandezFernandez2009", "Davies2015", "Haugen2019"],
    text: "Every day outside the test and transition weeks offers its planned session and two or three alternatives: shorter versions for a busy day, stand-ins for a match with no opponent or no court, and make-up sessions for work missed earlier in the week. Choosing one changes that day only, and Undo puts the planned session back. The app marks one option as recommended. It reads what you logged in the six days before, compares that with what the plan scheduled for those days and for today, and scores each option by the work it would supply that is still due, weighted in this order: match play, the heavy squat, jump sessions, sprints, a rest day, upper-body machines and throws, machine work in general, and the easy jog. The order follows the plan's purpose: the sport comes first, then the strength that goes with better jumping, sprinting and change of direction (Suchomel et al., 2016), then the jump and sprint work that carries over most directly to tennis movement (Deng et al., 2022; Rumpf et al., 2016), with steady running last because three matches already supply most of the conditioning (Fernandez-Fernandez et al., 2009). Because the measure is the plan itself, a taper, test or transition week leaves nothing to make up. Five rules limit the score. A make-up session is recommended only when the work it restores is due. A session with leg work is not recommended the day after leg work, in line with the 48–72 h usually left between plyometric sessions (Davies et al., 2015). Sprints earn no credit the day after sprints (Haugen et al., 2019). A stand-in for a match is never recommended while a match is due: it is there for a day with no court or no opponent. If two or more ratings were low at the last weekly check-in, the shorter options get a small bonus and the make-up and added sessions are not recommended, which follows the check-in's own advice to make the next week lighter. Ties go to the planned session, and a near-tie goes to the option you usually choose on that weekday, so the pick follows your own pattern when nothing more important is at stake. The weights and the rules are planning judgments made for this plan, not a validated algorithm, so treat the tag as a suggestion. The app knows only what was logged: days before your first logged session count as done as planned, and so does everything when nothing was logged in the last two weeks." },
  machines: { topic: "Why machines for everything but the squat", refs: ["Suchomel2016", "Kubo2019", "Haugen2023", "Behringer2013"],
    text: "The back squat stays as the one barbell lift because it is the plan's strength anchor: greater lower-body strength goes with better jumping, sprinting and change of direction (Suchomel et al., 2016), and full-depth squats grew the glutes and adductors more than half squats, with similar quadriceps growth (Kubo et al., 2019). Everything else moved to machines and cables. In a meta-analysis of 13 studies and 1,016 participants, free weights and machines produced similar gains in muscle size and in jump height, and strength gains were specific to the equipment trained and tested (Haugen et al., 2023). Machines also need less technique practice, which is a planning reason rather than a research finding: the week's skill practice belongs to tennis. Two limits are worth knowing. Machine strength transfers best to machines (Haugen et al., 2023), and in junior tennis players a machine-based program did not raise serve speed significantly while plyometrics did (Behringer et al., 2013). So the machines here build and maintain muscle; the transfer to the court is the job of the squat, the jumps and the throws." },
  testing: { topic: "Test day and the power tests", refs: ["FernandezFernandez2014", "Zourdos2016", "Helms2016"],
    text: "Each cycle ends with a Thursday test day (Mar 18, Jun 17 and Sep 23): a jump-and-reach countermovement jump, a standing broad jump, a medicine-ball rotational throw, a 5-10-5 shuttle and one squat single. Tennis federations use similar batteries, built from countermovement jumps, short sprints, a change-of-direction run, medicine-ball throws and serve speed measured by radar, and repeat them through the year to build a profile of each player (Fernandez-Fernandez et al., 2014). The versions here are chosen so that one person can run them in a gym with a tape measure and a phone. They are a practical adaptation, not the validated protocols, so compare your results only with your own earlier ones and keep the method identical each time: the same wall, ball, shoes and floor. Serve speed is optional because it needs a radar or an app; that review found it the most stable on-court measure. The squat test is one single at RPE 9, not a true maximum: experienced lifters' RPE ratings track bar speed closely (Zourdos et al., 2016), ratings are at their most accurate close to failure (Helms et al., 2016), and stopping there leaves the legs fit for Saturday's match. Log all of it under Progress, Power tests." },
  injury: { topic: "Injury prevention built into the plan", refs: ["Pluim2006", "Lauersen2018", "Ellenbecker2002", "EllenbeckerCools2010", "Andersson2017", "McClure2007", "Mine2017", "Tyler2010", "vanDyk2019", "Haroy2019"],
    text: "Tennis injuries cluster in the lower limb, then the upper limb and trunk (Pluim et al., 2006), and strength training cut sports injuries to about a third in pooled trials (Lauersen et al., 2018). Tennis players lose internal rotation in the hitting shoulder (Ellenbecker et al., 2002), so the plan includes external-rotation and scapular work on Tuesday and Thursday (Ellenbecker & Cools, 2010), similar to a program that reduced shoulder problems in handball players (Andersson et al., 2017), plus a daily cross-body stretch, which raised internal rotation by 20° in four weeks in one trial (McClure et al., 2007) and has moderate support in a systematic review (Mine et al., 2017). Eccentric wrist-extensor work is there for the hitting elbow; as a treatment it markedly improved chronic tennis elbow (Tyler et al., 2010), though it has not been tested for prevention. One gap should be stated plainly: the best-tested hamstring and groin exercises are bodyweight ones, the Nordic curl, which roughly halved hamstring injuries (van Dyk et al., 2019), and the Copenhagen adduction, which cut groin problems by 41% in footballers (Harøy et al., 2019). The leg-curl and adductor machines train the same muscles but have no injury trials of their own. Both bodyweight exercises are in the library as swaps for the machines if you want the tested versions." },
  selection: { topic: "Exercise selection", refs: ["Kubo2019", "SaezDeVillarreal2009"],
    text: "The squat is trained to full depth, hip crease below the top of the knee: full squats grew the glutes and adductors more than half squats, with similar quadriceps growth (Kubo et al., 2019). Thursday's speed squat uses 55–75% of the max for sets of two or three, far from failure, to practise standing up fast. Jumps are chosen by direction, vertical on Monday (pogo hops, then box, squat, countermovement and drop jumps) and lateral or horizontal on Thursday (line hops, lateral and skater bounds, broad jumps, split-step starts), to match the side-to-side movement of the court, and because mixing jump types worked better than repeating one (Sáez-Sáez de Villarreal et al., 2009). Throws cover the stroke patterns: overhead for the serve, rotational scoop and shot-put throws for groundstrokes, and slams or chest passes for general upper-body power. Machines and cables fill in what the squat and the jumps leave short: knee-flexion hamstring work, calves, hips, the upper back, shoulders and the rotator cuff." }
};
const R_ORDER_AFTER = { week: ["options"], power: ["plyo_dose", "landing", "sprints", "machines", "testing"] };

/* Exact replacements in rationale texts that are otherwise kept. */
const R_EDITS = {
  rpe: [
    ["So main lifts stay at RPE 7–9 and accessories at RPE 8–9.", "So the squat stays at RPE 7–9 and machine work at RPE 8–9."],
    ["Epley gave the smallest bench-press errors among the equations tested in trained adults (Nickerson et al., 2020), but rep-to-load relationships differ by exercise (Nuzzo et al., 2024) and equations underestimated the deadlift in untrained college students (LeSuer et al., 1997).", "Epley gave the smallest errors among the equations tested on the bench press in trained adults (Nickerson et al., 2020), but rep-to-load relationships differ by exercise (Nuzzo et al., 2024), so treat the squat estimate as approximate."],
    ["The formula also runs a little high from singles, which is why test-day attempts stop at your e1RM unless the second attempt is easy.", "The formula also runs a little high from singles, one reason the test-day squat stops at a single at RPE 9 instead of a true maximum."]
  ],
  rest: [
    ["Main lifts get 3–4 min between sets and compound accessories 2–3 min.", "The squat gets 3–4 min between heavy sets and the bigger machine lifts about 2 min; jumps and throws get 60–90 s, so that every rep is a best effort."],
    ["Accessories on every lifting day are paired as supersets of non-competing muscles, which roughly halves their time for the same volume", "Machine and cable work is paired as supersets of non-competing muscles, which roughly halves its time for the same volume"]
  ],
  warmup: [
    ["That is why the Nordic curls and Copenhagen adductions, which have their own injury trials, live in the lifting sessions (Harøy et al., 2019; van Dyk et al., 2019).", "That is why the plan relies on strength work, not stretching, for injury prevention; the Nordic curl and the Copenhagen adduction, which have their own injury trials, are in the library as swaps (Harøy et al., 2019; van Dyk et al., 2019)."]
  ],
  energy: [
    ["Using Compendium values of 3.5–6.0 METs for lifting, 5.0–8.0 for tennis and 7–10 for intervals (Herrmann et al., 2024), this schedule adds roughly 500–800 kcal a day above rest.", "Using Compendium values of 3.5–6.0 METs for gym work and 5.0–8.0 for tennis (Herrmann et al., 2024), about 4 h of gym and 5 h of tennis a week add roughly 400–800 kcal a day above rest."]
  ],
  supplements: [["On match and meet Saturdays it lands about 2 h before play;", "On match Saturdays it lands about 2 h before play;"]],
  busy: [["If time runs short, keep one heavy top set of each main lift, drop accessories first, and keep at least one tennis session.", "If time runs short, keep Monday's squat top set and one short jump session, drop machine work first, and keep the matches."]],
  ntrp: [["which cycle 3 is built around", "which cycle 2 is built around"]]
};
const R_REF_DROP = { rpe: ["LeSuer1997"] };

function replaceOnce(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error("expected one match in " + where + " for: " + from.slice(0, 60) + " (found " + n + ")");
  return text.replace(from, to);
}

export function buildRationale(base) {
  const out = [];
  base.forEach((r) => {
    const x = clone(r);
    if (R_NEW[x.id]) Object.assign(x, clone(R_NEW[x.id]));
    (R_EDITS[x.id] || []).forEach(([a, b]) => { x.text = replaceOnce(x.text, a, b, "rationale " + x.id); });
    if (R_REF_DROP[x.id]) x.refs = x.refs.filter((k) => R_REF_DROP[x.id].indexOf(k) < 0);
    out.push(x);
    (R_ORDER_AFTER[x.id] || []).forEach((id) => out.push(Object.assign({ id }, clone(R_NEW[id]))));
  });
  return out;
}

/* ------------------------------------------------------------------ tennis guide */
export function buildTennisInfo(base) {
  const T = clone(base);
  T.pathway = [
    "Cycle 1 (Dec 28, 2026-Mar 28, 2027), winter base. Three matches a week from the first week. Block 1 (weeks 1-4): consistency and depth; high-percentage cross-court play, balls past the service line, a second serve you trust. Block 2 (weeks 6-8): direction and the net; every short ball is an approach, split-step and first volley. Block 3 (weeks 10-11): first-step speed under pressure; tiebreaks, serve +1 and return +1 patterns. Weeks 12-13: easy matches around the test day; retest the tennis metrics.",
    "Join a team for the USTA Southern Oregon Adult 18 & Over league (team registration by Jan 29, 2027; players by Feb 5; local play Mar 5-June 20, 2027). You may play up on a 3.5 team.",
    "League play starts Mar 5, in week 10, before cycle 1 ends. A league match replaces the planned match nearest to it. If it lands on another day, move that week's sessions so that no gym session shares its day and one full rest day remains.",
    "Cycle 2 (Mar 29-Jun 27, 2027), league season. The Saturday match is the priority: gym work drops about a third of its sets and a fifth to a third of its jumps, and the Wednesday match rehearses Saturday's patterns. Log every match: score, first-serve %, double faults and unforced errors.",
    "Cycle 3 (Jun 28-Oct 3, 2027), toward 4.0. Aggressive returns, transition to the net and second-serve pressure. If your team wins its local league, the 18 & Over sectionals are Aug 6-8, 2027 (location to be announced); otherwise keep match play going with club play or summer tournaments. Final test day Sep 23, then the year-review week.",
    base.pathway[5], base.pathway[6], base.pathway[7]
  ];
  if (!/TennisLink/.test(T.pathway[5]) || !/Year-end ratings/.test(T.pathway[6]) || !/club programs/.test(T.pathway[7])) throw new Error("tennis pathway changed in the baseline");
  T.metricsNote = "Targets are practical coaching benchmarks, not research thresholds. Record them in week 1 and in each transition week (weeks 13, 26 and 40); during the league season, also note first-serve %, double faults and unforced errors after each match.";
  T.powerTests = [
    { id: "p_cmj", label: "Countermovement jump", unit: "in", how: "Jump and reach: highest touch minus standing reach, best of 3", better: "higher", min: 4, max: 60, step: 0.5 },
    { id: "p_broad", label: "Standing broad jump", unit: "in", how: "Line to the back of the nearest heel, landing held, best of 3", better: "higher", min: 30, max: 150, step: 0.5 },
    { id: "p_mbrot", label: "Med-ball rotational throw", unit: "ft", how: "3-kg ball from a forehand stance, best of 3 per side; log your better side", better: "higher", min: 5, max: 100, step: 0.5 },
    { id: "p_5105", label: "5-10-5 shuttle", unit: "s", how: "5 yd, 10 yd, 5 yd between three lines; best of 4 runs", better: "lower", min: 3, max: 15, step: 0.01 },
    { id: "p_serve", label: "Serve speed (optional)", unit: "mph", how: "Fastest of 10 first serves that land in, by radar or app", better: "higher", min: 20, max: 160, step: 1 }
  ];
  T.powerNote = "Test at the end of each cycle, on the Thursday of weeks 12, 25 and 39, and once in week 1 if you want a baseline. These are home versions of standard tests, so compare them only with your own earlier results and keep the method the same each time.";
  T.sources = base.sources.concat(["FernandezFernandez2014"]);
  return T;
}

/* ------------------------------------------------------------------ roadmap */
export function buildRoadmap(base) {
  const sq = base.computed.find((c) => c.lift === "squat");
  if (!sq || sq.rate_lb_per_year[0] !== 45 || sq.rate_lb_per_year[1] !== 56) throw new Error("squat rate changed in the baseline");
  return {
    method: "The squat rate comes from early-career competitive powerlifters (Latella et al., 2022): 20.2-25.4 kg a year, converted to pounds and applied from 405 lb. Those lifters trained the squat as their sport; here it is trained heavy once a week beside three matches, real progress slows each year (Latella et al., 2024; Ferrari et al., 2025), and the league-season cycle trains at lower volume to hold strength rather than build it (Bickel et al., 2011; Spiering et al., 2021). The squat milestones are therefore set below the population rate, and the dates are estimates, not promises. The jump milestone uses pooled plyometric trials, in which jump height rose about 5-9% (Markovic, 2007).",
    lifts: [{ lift: "squat", start: 405, goal: 500, milestones: [
      { when: "Mar 18, 2027 (week 12 test)", week: 12, cycle: 1, date: "2027-03-18", target: "410-415", note: "A full-volume winter cycle. The population rate gives about +10 to +13 lb in 12 weeks; the test is a single at RPE 9, so the estimate is conservative." },
      { when: "Jun 17, 2027 (week 25 test)", week: 25, cycle: 2, date: "2027-06-17", target: "410-420", note: "League-season cycle with about a third fewer sets: holding your March number is a good result." },
      { when: "Sep 23, 2027 (week 39 test)", week: 39, cycle: 3, date: "2027-09-23", target: "420-435", note: "Full-volume summer cycle and the year's best number; compare it with March to see your real rate." },
      { when: "2029 or later", target: "500", note: "About 1.7-2.1 years at early-career powerlifting rates; expect longer on one heavy squat day a week." }
    ] }],
    computed: [{ lift: "squat", start: 405, goal: 500, gap: 95, rate_lb_per_year: [45, 56], years_at_early_career_rate: [1.7, 2.1], block_gain_lb: [11, 14] }],
    bodyweightNote: "At 215 lb, today's 405-lb squat is about 1.9 x bodyweight and the 500-lb goal is 2.3 x.",
    power: [
      { when: "Week 1 (optional) or Mar 18, 2027", target: "Baseline", note: "Your first set of numbers is the baseline; there is no target for it." },
      { when: "Jun 17, 2027", target: "Hold, or a small gain", note: "League season at reduced jump volume: matching March is a good result." },
      { when: "Sep 23, 2027", target: "Jump height +5-9% over baseline", note: "The range pooled plyometric trials report; on a 20-in jump that is 1-2 in. No comparable figures exist for the home versions of the throw and the shuttle, so for those any steady improvement counts." }
    ],
    tennis: [
      { when: "Jan 29, 2027", target: "USTA team registered", note: "Southern Oregon Adult 18 & Over; players by Feb 5." },
      { when: "Mar 5-Jun 20, 2027", target: "League season", note: "Cycle 2 is built around it; three or more valid matches count toward a year-end rating." },
      { when: "Late Mar 2027 (week 13)", target: "Metrics retest", note: "Rally streak 20+, first serve 55%+, double faults 2 or fewer per set." },
      { when: "Aug 6-8, 2027", target: "Sectionals (if your team qualifies)", note: "Southern Oregon 18 & Over sectionals, location to be announced; otherwise club play or summer tournaments." },
      { when: "Dec 2027", target: "3.5", note: "Year-end rating after 3+ valid league matches." },
      { when: "Dec 2028", target: "4.0", note: "Possible if 2028 results support it; no study gives a typical timeline." }
    ],
    notes: [
      "Each cycle ends with a test day (Mar 18, Jun 17 and Sep 23). Enter the new squat max by the following Monday; the next cycle's loads recompute from it, starting with a calibration week at RPE 7 or below.",
      "The power tests only mean something if the method never changes: the same wall, ball, shoes and floor, at the same time of day.",
      "The roadmap assumes consistent training, sleep and enough food. A calorie deficit will slow strength gains."
    ],
    refs: ["Latella2022", "Latella2024", "Ferrari2025", "Bickel2011", "Spiering2021", "Markovic2007", "USTA_b", "USTAPNW2026"]
  };
}

/* ------------------------------------------------------------------ meals: wording for the new week */
const MEAL_EDITS = [
  ["On Saturdays with match play or a mock meet, the coffee gets the match-day carbohydrate add-on.", "On Saturdays with match play, the coffee gets the match-day carbohydrate add-on."],
  ["Saturdays with match play (9:00–11:00 am) or a mock meet (9:30 am–12:30 pm), with the coffee about 2 h before play", "Saturdays with match play (9:00–11:00 am), with the coffee about 2 h before play"],
  ["(7:00 am for 9:00 am match play; 7:00–7:30 am before a 9:30 am meet)", "(7:00 am for 9:00 am match play)"],
  ["about 2:00 pm, before Upper B", "about 2:00 pm"],
  ["a handful of almonds before Upper B covers the rest", "a handful of almonds in the afternoon covers the rest"],
  ["+ T3 + almonds before Upper B + T4", "+ T3 + almonds in the afternoon + T4"],
  ["Sunday: tennis 9:00–10:00 am, so have the protein coffee (and a snack such as dates with peanut butter) at about 7:30 am,", "Sunday: match play 8:30–10:00 am, so have the protein coffee (and a snack such as dates with peanut butter) at about 7:00 am,"],
  ["Mock-meet Saturdays (Dec 19, Mar 20, Jun 19 and Sep 25; 9:30 am–12:30 pm): have C1 at about 7:00–7:30 am, sip the sports drink and eat the banana (or half a bagel) between attempts, then T3 at about 12:45 pm.", "Test-day Thursdays (Mar 18, Jun 17 and Sep 23): eat the usual 2:45 pm snack. The session is short, with long rests, so it needs no extra fuel."],
  ["Saturday 7:00 am, about 2 h before 9:00 am match play (7:00–7:30 am before a 9:30 am mock meet)", "Saturday 7:00 am, about 2 h before 9:00 am match play"],
  ["Sunday 7:30 am, before 9:00 am tennis, or any weekend morning without match play", "Sunday 7:00 am, before 8:30 am match play, or any weekend morning without play"],
  ["Saturday 11:30 am after match play (12:45 pm after a mock meet), Sunday about 12:00 pm, or any weekend lunch", "Saturday 11:30 am after match play, Sunday about 12:00 pm, or any weekend lunch"],
  ["Saturday 5:00 pm dinner after Upper B, or Sunday 6:00 pm dinner.", "Saturday 5:00 pm dinner, or Sunday 6:00 pm dinner."],
  ["Upper B starts 4 h after play ends; a lifting session depends less on glycogen than a second match, so this lunch is enough.", "Sunday's match starts about 21 h after Saturday's ends, so this lunch and a normal dinner are enough."],
  ["2:00 pm: pre-lift snack: 1 oz of almonds", "2:00 pm: snack: 1 oz of almonds"],
  ["Meal plan version 2 starts in week 1 (Mon Oct 5):", "Meal plan version 2 starts in week 1 (Mon Dec 28):"],
  ["The first session is Sun Oct 4 (menu A, for program week 1, which starts Mon Oct 5).", "The first session is Sun Dec 27, 2026 (menu A, for program week 1, which starts Mon Dec 28)."],
  ["The rotation runs all 52 weeks; the last session is Sun Sep 26, 2027 (menu B, for week 52), and the Sunday that ends week 52 (Oct 3) has no cook.", "The rotation runs all 40 weeks; the last session is Sun Sep 26, 2027 (menu B, for week 40), and the Sunday that ends week 40 (Oct 3) has no cook."],
  ["Holiday weeks 8 (Thanksgiving, Thu Nov 26) and 12 (Christmas, Fri Dec 25) are menu B weeks. Leave the holiday-day dinner portions frozen and eat them later.", "No holiday in this plan year changes the weekday dinners. If you skip a prepped dinner, leave its portion frozen and eat it later."],
  ["The protein coffee and the evening cottage cheese carry on as usual; the yogurt bowl is optional on the holiday.", "The protein coffee and the evening cottage cheese carry on as usual on holidays; the yogurt bowl is optional."],
  ["New Year's Day (Fri Jan 1, week 13)", "New Year's Day (Fri Jan 1, week 1)"],
  ["Friday is usually a rest day (in week 8 the lower-body session moves to Friday for Thanksgiving), but the targets are the same every weekday for simplicity.", "Friday is a rest day, but the targets are the same every weekday for simplicity."],
  ["lifts 4x/week + 4.5 h tennis/week", "gym 3x/week + 5 h tennis/week"]
];

export function patchMeals(base) {
  const M = clone(base);
  const counts = MEAL_EDITS.map(() => 0);
  const walk = (v) => {
    if (typeof v === "string") {
      let t = v;
      MEAL_EDITS.forEach(([a, b], i) => { if (t.indexOf(a) >= 0) { counts[i] += t.split(a).length - 1; t = t.split(a).join(b); } });
      return t;
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") { const o = {}; Object.keys(v).forEach((k) => { o[k] = walk(v[k]); }); return o; }
    return v;
  };
  const out = walk(M);
  MEAL_EDITS.forEach(([a], i) => { if (!counts[i]) throw new Error("meal text not found: " + a.slice(0, 70)); });
  out.rotation = { A: [], B: [] };
  for (let n = 1; n <= 40; n++) out.rotation[n % 2 ? "A" : "B"].push(n);
  out.midweekHoliday = {};
  if (out.mealTimes.sun.breakfast !== "7:30 am") throw new Error("Sunday breakfast time changed in the baseline");
  out.mealTimes.sun.breakfast = "7:00 am";
  return out;
}
