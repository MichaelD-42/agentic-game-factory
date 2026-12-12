# Stryker runs again and reaches Silent Night

kind: defect
done when: `bun run mutation --mutate examples/silent-night/night/score.ts` and `bun run mutation` with no arguments each exit 0 and print a mutation score, and a `--mutate` run on a game module that imports an asset (a `.webp`, `.json`, `.mp3` or `?raw` file) passes Stryker's initial test run
spec: none

Builds on branch `factory/001-stryker-runs-and-reaches-silent-night`, which already makes both commands pass (score 95.65) by letting `vite.config.ts`, `brand.json` and each game's `.ts` files into the sandbox. Its fix check found the gap: a game's asset files stay out, so a unit test importing a module that loads one fails the initial test run, while docs/checks.md says any game's files can be mutated. Trigger: `bun run mutation --mutate <a game module whose import chain loads an asset>`.

The person chose to copy each game's assets into the sandbox (2026-12-12): add patterns such as `!/examples/*/**/*.{json,txt}` and `!/examples/*/assets/**`, covering every file kind a game module imports. Keep local customer and render data out of the sandbox (the config's comment). Leave the default `mutate` list, the 15-minute cap and the 2 workers as they are. docs/checks.md keeps saying a game's files are mutated by naming them.
Tests: the done-when commands are the check; no new test file.
Tunable: none
