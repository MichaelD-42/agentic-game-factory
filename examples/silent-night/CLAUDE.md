# Silent Night: decisions

- After each quest's playtest, run the `game-roaster` agent (`.claude/agents/game-roaster.md`) and
  accept or reject each finding with a reason, like a review finding.
- Playwright runs against `dist/` (`scripts/preview.mjs`): run `bun run build` before a spec, or it tests the old game.
- The night is a pure TypeScript simulation on a fixed step (positions, circles, grump bars); Phaser only
  draws and reads input. That keeps the balance sim and the rules in Vitest, and 200 grumps off Arcade bodies.
- Tests: rules and the balance sim in Vitest beside the code, one Playwright spec per rule reading
  `window.game`, the `playtest` skill's screenshots after every visible change, `game-review` before sharing.
- Grumps are pacified, never hurt: no blood, no death, no "kill" in text or names. "Grinch" is a trademark: the horde is the Humbugs.
- Canvas: 480x270 art grid at a whole number of device pixels per art pixel (`zoomFor` in `view.ts`), the view
  never smaller than 480x270 and grown on the longer side to fill the window, capped at 960 art px a side; `pixelArt`. Not the example's FIT.
- Controls: arrow keys or WASD; touch is a floating stick centred where a pointer lands on the left half, full speed at
  16 px drag (`night/stick.ts`). The Wichtel walks at 90 px/s, input clamped to length 1.
- The camera is moved by hand in `NightScene.update()` after the step, never `startFollow`: the snow, trees and
  footprints must draw at the same frame's scroll. Depth is screen y (`y - cam.scrollY`).
- Tests reach state through `window.game.scene.getScene("night")` (public `night`: Wichtel, horde, cocoa).
- Trees never block the Wichtel: the field stays open, as in the reference survivors-likes.
- Humbugs spawn on a ring half the view's diagonal plus 16 px from the Wichtel, so always off screen; one over twice
  that far is moved back to the ring. They walk at 40 px/s against his 90, from a 200-slot pool in typed arrays (`night/horde.ts`).
- Cocoa: 5 mugs, a bump costs one, shoves the Wichtel back and clears Humbugs within 24 px; then 1 s safe, in which
  Humbugs overlap him and nothing happens (the Vampire Survivors rule, the person's choice). At 0 the `sleepy` scene runs over the paused night and starts a fresh
  one; the night's seed is random per night, `night/random.ts` keeps tests and the balance sim replayable.
- Cookies: one every 0.7 s at the nearest grumpy Humbug within 160 px, straight at 180 px/s, hitting the first grump they
  touch (`night/cookies.ts`, a 32-slot pool). Two hits calm a Humbug: pink and smiling, it waddles away at 30 px/s for
  2.5 s, then frees its slot. Calm Humbugs never bump and are never targeted.
- Crumbs: a calmed Humbug drops one; within 48 px it flies to the Wichtel at 200 px/s and counts (`night.crumbs`, HUD
  under the mugs). The 200-slot crumb pool drops over the oldest when full. Tests read `night.pacified` and `night.crumbs`.
- Spawns: the table in `night/waves.ts`, one row per minute, the last held; nutcracker rows from minute 2 aim within 40 px of the Wichtel (the night's first 60 to 80 px, a warning) and leave the pool past twice the ring; from minute 3 every fourth row and one Humbug in four come from where he walks.
- Level-ups: a full joy bar opens `night.offer` and `stepNight` waits for `pick(night, k)`; the `cards` scene only draws it, so tests and the balance sim pick headless.
- The first card comes after 3 crumbs: honest play took 63 s to collect 7 (roast, 2026-11-30).
- Still bots taking cards (2026-11-30, seeds 1 to 5, first and last card): 7 of 10 asleep at 144 to 215 s on ring 300, 5 of 10 on ring 291 (the 480x270 view); the result swings with the ring.
