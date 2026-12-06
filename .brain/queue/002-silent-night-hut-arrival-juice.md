# Silent Night: the hut greets the Wichtel with a counting total, a glowing door and a fade

kind: feature
done when: `bunx playwright test examples/silent-night/hut.spec.ts` passes with one new test per effect below, and a screenshot of each effect is saved for the person to judge after the push
spec: none

The first half of quest 15d in `examples/silent-night/GAME.md`, from quest 10's roast: "+N tonight" above the crumb total, which counts up to the new total; a door that glows in candle yellow with the Wichtel stepping through it; a fade between the end screens and the hut. Follow the existing juice patterns (`juice.spec.ts`, the shake off switch) and the art rubric. The person judges the look from the screenshots after the push (decision 2026-12-06). Do not mark 15d done in GAME.md; item 003 finishes it.
Tests: in `examples/silent-night/hut.spec.ts`, reaching the hut through `hut` in `steps.ts`; each test reads state the game exposes on `window`: the "+N tonight" text and the total counting up to its final value, the door's glow and the Wichtel's step through it, the fade running between the end screen and the hut.
