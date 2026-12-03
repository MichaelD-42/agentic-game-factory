# Backlog

<!-- `- [ ] item`, newest at the top. Delete an item once it's done or dropped; git history keeps it, and shipped work goes to capabilities.md. -->

- [ ] Example game: the autopilot in `tests/game.ts` can lose all three lives at x = 8062, just before the laptop, depending on the moment it starts (3 of 31 start delays from 200 to 440 ms, 2026-12-03), so `tests/autopilot.spec.ts` fails a full gate now and then. Make the bot vary its timing after a death.
- [ ] CI: `tests/boot.spec.ts` sometimes fails on GitHub's runner with "CONTEXT_LOST_WEBGL: loseContext" (2026-11-30 on the starter, 2026-12-03 on the example game; 2 of the last 30 runs). Not reproduced locally without a GPU on 2 cores. Not yet explained.
- [ ] Silent Night quest 21 (next): harder nights; the person found the game way too easy after quest 8.
- [ ] Silent Night quests 15b to 15d: the rest of the visual juice (night, General and win, hut).
- [ ] Silent Night quest 16: night 2, the village, Elf Eetu.
- [ ] Silent Night quest 17: night 3, the frozen lake.
- [ ] Silent Night quest 18: night 4, the toy factory.
- [ ] Silent Night quest 19: night 5, the Humbug King, Santa freed, the ending.
- [ ] Silent Night quest 20 (bonus): gift evolutions, Banish, Frost difficulty.
- [ ] Silent Night balance sim (GAME.md quest 6): a seeded headless night in Vitest; a passive bot falls asleep before minute three, an upgrading bot reaches minute five, so balance edits in the quest loop cannot silently break the difficulty curve.
