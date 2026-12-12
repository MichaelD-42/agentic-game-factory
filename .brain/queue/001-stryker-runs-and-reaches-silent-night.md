# Stryker runs again and reaches Silent Night

kind: defect
done when: `bun run mutation --mutate examples/silent-night/night/score.ts` and `bun run mutation` with no arguments each exit 0 and print a mutation score
spec: none

Today `bun run mutation` stops before mutating anything, with or without `--mutate`. Stryker's initial test run fails with "Cannot find module '../vite.config' imported from .../unit/gallery.test.ts", because `stryker.config.mjs`'s `ignorePatterns` keep `vite.config.ts` out of the sandbox. The same patterns keep `examples/silent-night/` out entirely, so its tests and sources can't run there either. Trigger: run `bun run mutation` from a clean checkout of origin/main (seen 2026-12-12).

Fix the sandbox patterns so the initial test run passes and Silent Night's sources and tests are copied in. Leave the default `mutate` list, the 15-minute cap and the 2 workers as they are: Silent Night is reached through `--mutate <files>`, which is how a factory builder mutates the files it changed. Keep local customer and render data out of the sandbox (the config's comment). Update the `bun run mutation` row and the `--mutate` paragraph in docs/checks.md to say a game's files are mutated by naming them.
Tests: the two done-when commands are the check; no new test file.
Tunable: none
