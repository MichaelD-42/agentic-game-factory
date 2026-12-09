# Backlog

<!-- `- [ ] item`, newest at the top. Delete an item once it's done or dropped; git history keeps it, and shipped work goes to capabilities.md. -->

- [ ] CI: the boot test loses the WebGL context on GitHub's runner, 2 of 30 runs; last 2026-12-09, run 48236636771 (stuck: the cause, Chrome forced onto Vulkan without a Vulkan driver, is shown only in a local emulation, never on the runner, and the second review found the new test cannot fail against the probe it guards; evidence from the runner needs a CI run, which the factory may not push; branch factory/000-ci-48236636771)
- [ ] Silent Night quest 19: night 5, the Humbug King, Santa freed, the ending.
- [ ] Silent Night quest 21, balance, after quest 19: the first two minutes are a bit too easy, and one night's crumbs buy far too much in the hut (the person's play, 2026-12-04).
- [ ] Silent Night: the balance bot does not model the village: it ignores the 60 % song-ring slow (bot.ts danger/notes) and treats standing carolers as approaching (gapTo), so night 2's tuning (CHOIR_GRUMP 140, CHOIRS cap, bells tiers) rests on it; fix with quest 21, the person's own play as the measure.
- [ ] Silent Night quest 20 (bonus): gift evolutions, Banish, Frost difficulty.
