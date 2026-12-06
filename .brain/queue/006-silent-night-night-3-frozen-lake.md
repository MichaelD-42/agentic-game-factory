# Silent Night: night 3, the frozen lake, with ice, snowball grumps, the Frost Grump and Elf Lumi

kind: feature
done when: `bunx playwright test examples/silent-night/` and `bun run test` pass with the tests in the spec's "Night 3" section, and `balance.test.ts` plays night 3 to the spec's balance bars
spec: .brain/specs/2026-12-06-silent-night-nights-2-to-4-design.md

Quest 17 in `examples/silent-night/GAME.md`, as the spec's "Shared" and "Night 3, the frozen lake" sections describe; open night 3's sign on the map. Add Lumi with the `free-an-elf` skill. Save screenshots of the lake, a snowball grump's throw and the Frost Grump for the person to judge after the push. Mark quest 17 done in GAME.md.
Tests: rules (ice slide, snowball hit, the Frost Grump's cycle, Lumi's gift) in Vitest beside their modules and in `night/balance.test.ts`; in Playwright, Lumi in `elves.spec.ts`, the slide, the hit and the boss in a new `lake.spec.ts`.
