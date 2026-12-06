# Silent Night: night 2, the village, with carolers, the Choirmaster and Elf Eetu

kind: feature
done when: `bunx playwright test examples/silent-night/` and `bun run test` pass with the tests in the spec's "Night 2" section, and `balance.test.ts` plays night 2 to the spec's balance bars
spec: .brain/specs/2026-12-06-silent-night-nights-2-to-4-design.md

Quest 16 in `examples/silent-night/GAME.md`, as the spec's "Shared" and "Night 2, the village" sections describe; open night 2's sign on the map. Add Eetu with the `free-an-elf` skill. Save screenshots of the village, a caroler group and the Choirmaster for the person to judge after the push. Mark quest 16 done in GAME.md.
Tests: rules (song ring slow, the Choirmaster's cycle, Eetu's gift) in Vitest beside their modules and in `night/balance.test.ts`; in Playwright, Eetu in `elves.spec.ts`, the slow and the boss in a new `village.spec.ts`, the map's night 2 in `map.spec.ts`.
