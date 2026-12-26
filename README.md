# Court & Spring

A 40-week tennis and plyometric training planner, built from [Court & Barbell](https://github.com/dylankelzer/court-and-barbell). It is one web page that installs on a phone's home screen and works offline.

## The week

| Day | Session |
| --- | --- |
| Monday | Gym A: vertical jumps, heavy back squat, leg machines |
| Tuesday | Gym B: medicine-ball throws, upper-body machines and cables |
| Wednesday | Match (evening) |
| Thursday | Gym C: lateral and reactive jumps, speed squat, hip machines |
| Friday | Rest |
| Saturday | Match (long) |
| Sunday | Match, then the week's meal prep |

- The back squat is the only heavy barbell lift. Everything else in the gym is a jump, a throw, a machine or a cable.
- Three cycles: winter base (weeks 1 to 13), league season (weeks 14 to 26) and summer power (weeks 27 to 40), starting Monday, December 28, 2026.
- Each cycle moves through three blocks: landing and loading, strength and maximal jumps, then reactive jumps, with deload weeks between them.
- Each cycle ends with a Thursday test day (March 18, June 17 and September 23, 2027): a countermovement jump, a standing broad jump, a medicine-ball rotational throw, a 5-10-5 shuttle and one squat single at RPE 9.
- The Evidence tab explains each choice and cites its sources.

## What changed from Court & Barbell

- New program data: weeks, sessions, prescriptions, exercise library, targets, explanations and references.
- One barbell lift (the squat) in the header, the load calculations, Progress and the exports.
- A jump-contact count for every week, beside the power targets in the coverage panel.
- Exercise slots that change with the block (for example box jumps, then countermovement jumps, then drop jumps).
- Test days as ordinary Thursday sessions, with a Power tests log in Progress in place of the mock meets.
- Its own name, icon, colours, storage keys (`court-spring.`) and cache names (`cs-`), so both apps can be installed from the same web address without sharing data.

The meal plan, recovery routines, warm-up player, logging and offline behaviour are the baseline's. The meal plan is carried over with its wording and dates adjusted; its recipes and nutrition numbers were not changed.

## Use it

Open `index.html` from any static web server. With GitHub Pages turned on for this repository (Settings, Pages, deploy from the `main` branch, root folder), the app is at `https://dylankelzer.github.io/court-and-spring/`. On an iPhone, open that address in Safari, tap Share, then Add to Home Screen.

Everything you log stays in the browser's storage on that device. Use Save backup in the app to keep a copy or to move to another phone.

## Rebuild it

The page is generated. Do not edit `index.html` by hand; change the tools and rebuild.

```
git clone https://github.com/dylankelzer/court-and-barbell ../court-and-barbell
node tools/build.mjs          # writes index.html, sw.js, manifest.webmanifest, icon.svg, library.json
node tools/smoke-test.mjs     # opens the build in a headless browser and checks it
```

| File | What it holds |
| --- | --- |
| `tools/spec.mjs` | The plan: weeks, sessions, sets and reps, exercise library, targets |
| `tools/content.mjs` | Explanations, new references, tennis pathway, roadmap, meal-plan wording |
| `tools/patch.mjs` | The code changes to the baseline page, each an exact replacement with the number of matches it must have |
| `tools/theme.mjs` | Colours: the baseline's green theme turned to blue at the same lightness |
| `tools/icon.mjs`, `tools/make-icons.mjs` | The icon and its PNG files (needs Playwright; run only when the icon changes) |
| `tools/check-data.mjs` | Checks that sessions, prescriptions and citations refer to things that exist |
| `tools/smoke-test.mjs` | Browser checks (needs Playwright) |

The build was made against Court & Barbell at commit `8383460`. If the baseline changes a line that a patch depends on, the build stops and names the patch.

## Limits worth knowing

- The jump-contact guide (80 to 140 a week) is set below textbook beginner volumes on purpose, because three matches add many uncounted landings. That margin is a planning choice, not a tested dose.
- The power tests are home versions of standard tests. Compare results only with your own earlier results, measured the same way.
- The plan is general training information, not medical advice. Sharp pain in a knee, shin or Achilles tendon during jumps is a reason to stop and see a clinician.
