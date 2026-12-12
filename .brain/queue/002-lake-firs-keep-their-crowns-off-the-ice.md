# Night 3: lake firs keep their crowns off the ice

kind: defect
done when: `bun run test` passes, including `examples/silent-night/night/ice.test.ts`'s placement test (no tree's image on ice across night 3's layout); and `lake.spec.ts`'s slide test passes with `stand()` checking ice along the direction of travel
spec: none

Builds on branch `factory/002-lake-firs-keep-their-crowns-off-the-ice`, where the placement fix (`offIce` in `night/ice.ts`, called from `forest.ts`, tested in `ice.test.ts`) is built and green. What stopped it: the approved 100 to 160 px all-round ring for `stand()` finds no spot, because ice patches are at most 75 px high, while the slide test's walk plus slide travels 88.5 to 91.5 px.

The person chose (2026-12-12) to have `stand()` check only the direction of travel: it finds a spot with ice under the Wichtel and along the path the slide test walks and slides (right), instead of in a ring all round. The slide test keeps its 1 s walk.
Tests: `examples/silent-night/night/ice.test.ts` as built on the branch; `examples/silent-night/lake.spec.ts`'s existing slide test with the directional `stand()`.
Tunable: `stand()`'s reach along the direction of travel, 100 to 160 px; bar: the Wichtel's measured travel (walk plus slide) stays on the checked stretch with at least 10 px to spare, and `stand()` still finds a spot.
