# Backlog

<!-- `- [ ] item`, newest at the top. Delete an item once it's done or dropped; git history keeps it, and shipped work goes to capabilities.md. -->

- [ ] CI: `tests/boot.spec.ts` sometimes fails on GitHub's runner with "CONTEXT_LOST_WEBGL: loseContext" (2026-11-30 on the starter, 2026-12-03 on the example game; 2 of the last 30 runs). Not reproduced locally without a GPU on 2 cores. Not yet explained.
- [ ] Silent Night quest 19: night 5, the Humbug King, Santa freed, the ending.
- [ ] Silent Night quest 21, balance, after quest 19: the first two minutes are a bit too easy, and one night's crumbs buy far too much in the hut (the person's play, 2026-12-04).
- [ ] Silent Night: the balance bot does not model the village: it ignores the 60 % song-ring slow (bot.ts danger/notes) and treats standing carolers as approaching (gapTo), so night 2's tuning (CHOIR_GRUMP 140, CHOIRS cap, bells tiers) rests on it; fix with quest 21, the person's own play as the measure.
- [ ] Silent Night quest 20 (bonus): gift evolutions, Banish, Frost difficulty.
