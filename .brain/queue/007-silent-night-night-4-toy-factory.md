# Silent Night: night 4, the toy factory, with belts, wind-up squads, the Clockwork Colonel and Elf Tähti

kind: feature
done when: `bunx playwright test examples/silent-night/` and `bun run test` pass with the tests in the spec's "Night 4" section, and `balance.test.ts` plays night 4 to the spec's balance bars
spec: .brain/specs/2026-12-06-silent-night-nights-2-to-4-design.md

Quest 18 in `examples/silent-night/GAME.md`, as the spec's "Shared" and "Night 4, the toy factory" sections describe; open night 4's sign on the map. Add Tähti with the `free-an-elf` skill. Save screenshots of the factory floor, a wind-up squad and the Clockwork Colonel for the person to judge after the push. Mark quest 18 done in GAME.md.
Tests: rules (belt carry, the squad's wind-up stop, the Colonel's cycle, Tähti's gift) in Vitest beside their modules and in `night/balance.test.ts`; in Playwright, Tähti in `elves.spec.ts`, the carry, the stop and the boss in a new `factory.spec.ts`.
