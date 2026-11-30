# Silent Night: decisions

- After each quest's playtest, run the `game-roaster` agent and accept or reject each finding with a reason.
- Playwright runs against `dist/` (`scripts/preview.mjs`): run `bun run build` before a spec, or it tests the old game.
- The night is a pure TypeScript simulation on a fixed step; Phaser only draws and reads input, so rules and the balance sim run in Vitest.
- Tests: rules and the balance sim in Vitest, one Playwright spec per rule reading `window.game`, playtest screenshots after every visible change.
- Grumps are pacified, never hurt: no blood, death or "kill" in text or names. "Grinch" is a trademark: the horde is the Humbugs.
- Canvas: 480x270 art grid at whole device pixels per art pixel (`zoomFor` in `view.ts`), grown on the longer side up to 960; `pixelArt`, not FIT.
- Controls: arrows or WASD; touch is a floating stick on the left half, full speed at 16 px drag (`night/stick.ts`); he walks 90 px/s.
- The camera moves by hand in `NightScene.update()` after the step, never `startFollow`, so snow and trees draw at the same scroll; depth is screen y (`y - cam.scrollY`).
- Tests reach state through `window.game.scene.getScene("night")` (public `night`: Wichtel, horde, cocoa).
- Trees never block the Wichtel: the field stays open, as in the reference survivors-likes.
- Humbugs: a 200-slot typed-array pool (`night/horde.ts`), spawned on a ring of half the view's diagonal plus 16 px, back to the ring past twice that, 40 px/s.
- Cocoa: 5 mugs; a bump costs one, shoves him and clears 24 px, then 1 s safe (the person's choice); at 0 the `sleepy` scene starts a fresh, randomly seeded night.
- Cookies: every 0.7 s at the nearest grump within 160 px, 180 px/s (`night/cookies.ts`); two calm a Humbug, which waddles off pink and frees its slot after 2.5 s.
- Crumbs: a calmed grump drops one; within 48 px it flies to him and counts (`night.crumbs`); the 200-slot pool drops the oldest when full.
- Spawns: the table in `night/waves.ts`, one row per minute, the last held; nutcracker rows from minute 2 aim within 40 px of the Wichtel (the night's first 60 to 80 px, a warning) and leave the pool past twice the ring; from minute 3 every fourth row and one Humbug in four come from where he walks.
- Level-ups: a full joy bar opens `night.offer` and `stepNight` waits for `pick(night, k)`; the `cards` scene only draws it, so tests and the balance sim pick headless.
- The first card comes after 3 crumbs: honest play took 63 s to collect 7 (roast, 2026-11-30).
- Still bots taking cards (2026-11-30, seeds 1 to 5, first and last card): 7 of 10 asleep at 144 to 215 s on ring 300, 5 of 10 on ring 291 (the 480x270 view); the result swings with the ring.
