# Backlog

<!-- `- [ ] item`, newest at the top. Delete an item once it's done or dropped; git history keeps it, and shipped work goes to capabilities.md. -->

- [ ] Silent Night: night 4, the toy factory, with belts, wind-up squads, the Clockwork Colonel and Elf Tähti (stuck: the second review pass still rates two spec departures Important that only the person can approve: Lumi moved right of the hut with solid bubble lines for every elf, and lit huts stepping off belts; both are in decisions.md marked "awaiting the person's approval", and all 785 tests pass; branch factory/007-silent-night-night-4-toy-factory)
- [ ] Silent Night night 3: a fir planted just south of an ice patch hangs its crown over the ice and can hide a snowball's landing shadow, so the Wichtel is hit with no visible warning; forest.ts:50's shore check tests only the tree's foot and 8 px either side, and a tree fades only when it covers the Wichtel (found by review 2026-12-10, not seen on screen). Also widen lake.spec.ts stand()'s 60 px ground check: the slide test moves him about 80 px.
- [ ] CI: the boot test loses the WebGL context on GitHub's runner, 2 of 30 runs; last 2026-12-09, run 48236636771 (stuck: the cause, Chrome forced onto Vulkan without a Vulkan driver, is shown only in a local emulation, never on the runner, and the second review found the new test cannot fail against the probe it guards; evidence from the runner needs a CI run, which the factory may not push; branch factory/000-ci-48236636771)
- [ ] Silent Night quest 19: night 5, the Humbug King, Santa freed, the ending.
- [ ] Silent Night quest 21, balance, after quest 19: the first two minutes are a bit too easy, and one night's crumbs buy far too much in the hut (the person's play, 2026-12-04).
- [ ] Silent Night: the balance bot does not model the village: it ignores the 60 % song-ring slow (bot.ts danger/notes) and treats standing carolers as approaching (gapTo), so night 2's tuning (CHOIR_GRUMP 140, CHOIRS cap, bells tiers) rests on it; fix with quest 21, the person's own play as the measure.
- [ ] Silent Night quest 20 (bonus): gift evolutions, Banish, Frost difficulty.
