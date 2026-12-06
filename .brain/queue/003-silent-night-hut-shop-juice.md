# Silent Night: buying in the hut pops, refusing shakes, and Aino speaks in a bubble

kind: feature
done when: `bunx playwright test examples/silent-night/hut.spec.ts` passes with one new test per effect below, and a screenshot of each effect is saved for the person to judge after the push
spec: none

The second half of quest 15d in `examples/silent-night/GAME.md`. From quest 11's roast: a buy pops its card, flashes candle yellow and sends crumbs from the counter; a refused buy shakes its card; the night after a buy shows the owned perks once (a pull ring for the magnet). From quest 12's: a speech bubble with a tail over the freed elf and "Aino moved in!" on the first visit, whole on a phone, where the left edge cuts her lines today. Follow the existing juice patterns and the art rubric. The person judges the look from the screenshots after the push (decision 2026-12-06). Mark 15d done in GAME.md.
Tests: in `examples/silent-night/hut.spec.ts`, reaching the hut through `hut` in `steps.ts`; each test reads state on `window`: the bought card's pop and flash and the crumbs leaving the counter, the refused card's shake, the owned perks shown on the next night and not the one after, and Aino's bubble with "Aino moved in!" lying fully inside an 844x390 viewport on the first visit only.
