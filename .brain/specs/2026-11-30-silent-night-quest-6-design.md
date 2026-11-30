# Silent Night quest 6: balance sim — design

**Why.** Balance has been tuned by hand-run probes that were thrown away, and one stored result was measured on a ring the
real game does not use. A seeded headless night in Vitest makes "standing still loses, dodging survives" a rule the
gate checks on every commit.

**Approach.** The person chose a dodging bot over the quest line's fixed circle (a circle walks into rows and sleeps
sooner than standing still, measured on 5 seeds), and retuning the spawn table over loosening the targets. Rejected:
"circle as written" (would need a much easier night for everyone); "sim only" (leaves the rule unchecked).

**Design.**

- `night/balance.test.ts` plays `night(seed, ring)` through `stepNight` at 60 Hz, headless, up to 5:00, picking the
  first card at every level-up.
- Still bot: no input. Dodging bot: each step walks away from grumpy slots within reach, each weighted by inverse
  squared distance; no grump near, it stands.
- Seeds 1 to 5, at two rings: 291 (the 480x270 view) and 567 (the widest 960x540 view).
- Asserts: every still night is asleep before 3:00; every dodging night is awake at 5:00.
- Retune only the numbers in `night/waves.ts` until both hold. A control run with the table broken must make them fail.

**Left to the builder.** The dodger's reach and weighting; which table numbers move.

**Anti-goals.** No change to game rules outside the table; no bot code in the shipped game.
