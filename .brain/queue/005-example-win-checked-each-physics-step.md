# The example's win is checked each physics step, so a stalled frame cannot carry the wizard onto the laptop

kind: defect
done when: a new test in `tests/autopilot.spec.ts` puts the wizard at running speed just short of the finish line, blocks the page's main thread for the tuned stall, and after he stops finds `laptop.x - player.sprite.x > 60`; it fails on the code before the change and passes after; `bun run check` passes
spec: none

The flake: `tests/autopilot.spec.ts` "an autopilot finishes the example level at 1920x1080, starting after 700 ms" failed `gap > 60` in 1 of 1 full browser run (factory item 005, 2026-12-13) and passed alone 3 of 3. Trigger: a long frame near the finish line. Hypothesis, not yet confirmed: `run.arrive()` runs once per drawn frame in `LevelScene.update()` (`levels/level-scene.ts`), while the wizard moves in physics steps (`WORLD_STEP` in `entities/wizard.ts`) and Phaser's arcade world runs every step a long frame owes, so he passes `goal - FINISH` by several steps before `finishRun()` brakes him.

1. Write the stall test first and see it fail on today's code. If no stall length in the tunable range makes it fail, the hypothesis is wrong: set the item aside as stuck with the measured gaps, and change no game code.
2. Move `run.arrive()` into the physics step. It runs on every step, including the step in which a stomp starts a hit-stop (the case the comment above today's call guards: skipped there, he once stopped 48 px from the goal). It reads the wizard body's centre x, since `sprite.x` is drawn between steps. Remove the per-frame call in `update()` and move its comment with it.

Not in scope: Silent Night, `FINISH`, the `gap > 60` bar and the four finish runs, which stay unchanged.
Tests: the one new Playwright test in `tests/autopilot.spec.ts`, reading state through `window.game` as its neighbours do; the existing stomp-before-finish and finish-run tests must still pass.
Tunable: the test's main-thread stall, 200 to 1000 ms. Bar: on the code before the change the test fails with the gap at 60 px or less.
