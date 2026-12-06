# Silent Night: the hut's door opens a night map

kind: feature
done when: `bunx playwright test examples/silent-night/` passes with the three map tests in the spec's "Shared" section, and `bun run test` passes
spec: .brain/specs/2026-12-06-silent-night-nights-2-to-4-design.md

The first part of quest 16 in `examples/silent-night/GAME.md`: the night map of five signs after the hut's door, built with night 1 alone, as the spec's "Shared" section describes. Enter, Enter from the hut must still start night 1 on a new save. Save a screenshot of the map for the person to judge after the push.
Tests: a new `examples/silent-night/map.spec.ts`, reaching the hut through `hut` and the door through `door` in `steps.ts`, reading the map's choice and lock state on `window`; any rule of which night is open goes in a Vitest test beside its module.
