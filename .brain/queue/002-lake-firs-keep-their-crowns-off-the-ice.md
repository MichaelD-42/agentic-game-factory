# Night 3: lake firs keep their crowns off the ice

kind: defect
done when: `bun run test` passes, including a new test in `examples/silent-night/night/ice.test.ts` that builds night 3's forest layout and finds no tree whose image overlaps ice, seen failing against today's foot-only shore check; and `lake.spec.ts`'s slide test passes with the widened `stand()` ring
spec: none

A fir planted just south of an ice patch hangs its crown over the ice and can hide a snowball's landing shadow, so the Wichtel is hit with no visible warning. Trigger: `forest.ts`'s `plant` tests only the tree's foot and `SHORE` (8 px) either side with `onIce`, while a fir is drawn up to 32x44 px upward from its foot (origin 0.5, 1). Found by review 2026-12-10, not seen on screen.

Fix at planting: on the lake, plant no tree whose whole image rectangle (its texture's width and height from its foot, plus `SHORE`) touches ice, as `SHORE`'s comment already intends. Put that check in a pure function beside `onIce` in `night/ice.ts`, so Vitest tests it without Phaser, and call it from `forest.ts`. No per-frame fading for shadows; other grounds unchanged.

Also widen `lake.spec.ts`'s `stand()` ring (60 px today): the slide test walks right 1 s and then slides, about 80 px, so the Wichtel can leave the spot `stand()` found.
Tests: `examples/silent-night/night/ice.test.ts` for the placement rule (no tree's rectangle on ice across night 3's layout); `examples/silent-night/lake.spec.ts`'s existing slide test with the widened ring.
Tunable: `stand()`'s ring radius, 100 to 160 px; bar: in the slide test the Wichtel's measured travel (walk plus slide) stays inside the ring with at least 10 px to spare, and `stand()` still finds a spot.
