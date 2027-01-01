# Court & Spring

A 40-week tennis and plyometric training planner, built from [Court & Barbell](https://github.com/dylankelzer/court-and-barbell). It is one web page that installs on a phone's home screen and works offline.

## The week

| Day | Session |
| --- | --- |
| Monday | Gym A: vertical jumps, heavy back squat, leg machines |
| Tuesday | Gym B: medicine-ball throws, upper-body machines and cables, then a 20-minute easy jog |
| Wednesday | Match (evening) |
| Thursday | Gym C: lateral and reactive jumps, short sprints, speed squat, hip machines |
| Friday | Rest |
| Saturday | Match (long) |
| Sunday | Match, then the week's meal prep |

- The back squat is the only heavy barbell lift. Everything else in the gym is a jump, a throw, a machine or a cable.
- Three cycles: winter base (weeks 1 to 13), league season (weeks 14 to 26) and summer power (weeks 27 to 40), starting Monday, December 28, 2026.
- Each cycle moves through three blocks: landing and loading, strength and maximal jumps, then reactive jumps, with deload weeks between them.
- Each cycle ends with a Thursday test day (March 18, June 17 and September 23, 2027): a countermovement jump, a standing broad jump, a medicine-ball rotational throw, a 5-10-5 shuttle and one squat single at RPE 9.
- Sprints are short on purpose: 3 to 6 sprints of 10 to 15 m with full rest, 30 to 75 m in all on Thursday. The jog is 20 easy minutes once a week.
- The Evidence tab explains each choice and cites its sources.

## Options for each day

Outside the test and transition weeks, every day offers its planned session and two or three alternatives: a shorter version for a busy day, a stand-in for a match with no opponent or no court, and make-up sessions for work missed earlier in the week. Today shows them above the day's sessions, and the Week view has a menu under each day. Choosing one changes that day only.

One option is marked as recommended. The app reads what was logged in the six days before, compares it with what the plan scheduled for those days and for the day itself, and scores each option by the work it would supply that is still due, weighted in this order: match play, the heavy squat, jump sessions, sprints, a rest day, upper-body machines and throws, machine work in general, the easy jog. A make-up session is recommended only when the work it restores is due, leg work is not recommended the day after leg work, a stand-in for a match is never recommended while a match is due, and a near-tie goes to the option usually chosen on that weekday. After a weekly check-in with two or more low ratings, the shorter options get a small bonus and the make-up and added sessions are not recommended. A taper, test or transition week leaves nothing to make up, because the measure is the plan itself. Days before the first logged session count as done as planned, and so does everything when nothing was logged in the last two weeks.

## What changed from Court & Barbell

- New program data: weeks, sessions, prescriptions, exercise library, targets, explanations and references.
- One barbell lift (the squat) in the header, the load calculations, Progress and the exports.
- A jump-contact count for every week, beside the power targets in the coverage panel.
- Exercise slots that change with the block (for example box jumps, then countermovement jumps, then drop jumps).
- Test days as ordinary Thursday sessions, with a Power tests log in Progress in place of the mock meets.
- Options for each day with a recommended pick, a sprint row in the power targets and a goal for the easy jog.
- Its own name, icon, colours, storage keys (`court-spring.`) and cache names (`cs-`), so both apps can be installed from the same web address without sharing data.
- A calmer interface. In Today only the exercise that holds the next set is open; the ones still to come are one line each with their target, open on a tap, and open by themselves when their turn comes. The top of Today is shorter on a phone, cards and controls are lighter, and numbers are set in the reading font with even-width numerals instead of a monospace.

The meal plan, recovery routines, warm-up player, logging and offline behaviour are the baseline's. The meal plan is carried over with its wording and dates adjusted; its recipes and nutrition numbers were not changed.

## Use it

Open `index.html` from any static web server. With GitHub Pages turned on for this repository (Settings, Pages, deploy from the `main` branch, root folder), the app is at `https://dylankelzer.github.io/court-and-spring/`. On an iPhone, open that address in Safari, tap Share, then Add to Home Screen.

Everything you log stays in the browser's storage on that device. If the browser is set to refuse all site data, the app says at once that nothing is being kept. Use Save backup in the app to keep a copy or to move to another phone. Add the app to the Home Screen before you start logging, and log there: Safari can delete a website's stored data after seven days of Safari use without a visit to that site, a limit that WebKit does not apply to a web app on the Home Screen, which is not part of Safari and so keeps its own data ([WebKit, 2020](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)). Logs made in Safari before installing therefore do not appear in the Home Screen app; Save backup and Import backup carry them over.

## Rebuild it

The page is generated. Do not edit `index.html` by hand; change the tools and rebuild.

```
git clone https://github.com/dylankelzer/court-and-barbell ../court-and-barbell
node tools/build.mjs          # writes index.html, sw.js, manifest.webmanifest, icon.svg, library.json
node tools/smoke-test.mjs     # opens the build in a headless browser and checks it
node tools/simulate-use.mjs   # a simulated user: 14 weeks of daily use, tapped through the page
```

| File | What it holds |
| --- | --- |
| `tools/spec.mjs` | The plan: weeks, sessions, sets and reps, exercise library, targets |
| `tools/content.mjs` | Explanations, new references, tennis pathway, roadmap, meal-plan wording |
| `tools/patch.mjs` | The code changes to the baseline page, each an exact replacement with the number of matches it must have |
| `tools/options.js`, `tools/options.css` | The day options: the chooser, the recommendation and their styles, added to the page whole |
| `tools/polish.js`, `tools/polish.css` | The interface: which exercise cards fold in Today, and the stylesheet that comes last and sets the look |
| `tools/theme.mjs` | Colours: the baseline's green theme turned to blue at the same lightness |
| `tools/icon.mjs`, `tools/make-icons.mjs` | The icon and its PNG files (needs Playwright; run only when the icon changes) |
| `tools/check-data.mjs` | Checks that sessions, prescriptions and citations refer to things that exist |
| `tools/smoke-test.mjs` | Browser checks (needs Playwright) |
| `tools/simulate-use.mjs` | A simulated user on a phone-sized screen: opens the app three times a day, chooses options, logs sets, matches and check-ins, and reports errors, lost entries and odd recommendations (`--persona steady`, `busy`, `keen` or `plan`; `--weeks 40` for the whole plan) |

The build was made against Court & Barbell at commit `8383460`. If the baseline changes a line that a patch depends on, the build stops and names the patch.

## Limits worth knowing

- The jump-contact guide (80 to 140 a week) is set below textbook beginner volumes on purpose, because three matches add many uncounted landings. That margin is a planning choice, not a tested dose.
- The sprint totals are a small adaptation of sprint-coaching practice for a tennis player who also jumps, squats and plays three matches. They are a planning choice, not a dose taken from a trial.
- The recommended option comes from weights and rules written for this plan. It is a suggestion, not a validated algorithm, and it only knows what was logged.
- The power tests are home versions of standard tests. Compare results only with your own earlier results, measured the same way.
- The plan is general training information, not medical advice. Sharp pain in a knee, shin or Achilles tendon during jumps is a reason to stop and see a clinician.
