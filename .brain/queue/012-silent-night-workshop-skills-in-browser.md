# Silent Night: the Christmas star, Reindeer, Lantern and Lucky sock checked in the browser

kind: feature
done when: one new test in `examples/silent-night/workshop.spec.ts` takes the Christmas star, Reindeer, Lantern and Lucky sock as they are offered and reads one effect each through `window.game`; run once with each of the four rules switched off in turn, it fails each time; `bun run check` passes
spec: none

`night/workshop.test.ts` (Vitest) tests all four rules; `workshop.spec.ts` checks only Baubles and the Warm scarf in the browser. One combined test, not four, since buying and taking a card run the same shop and card code the two existing specs already cover.

- Start the hut with all four already bought through the save: `hutWith(page, '{"perks":{"star":1,"reindeer":1,"lantern":1,"sock":1}}')` (crumbs as needed). Buying by keys is not repeated.
- Go into the night, `quiet` it, and take each skill with `takeWhenOffered`.
- Effects read: the star's beam calms a grump placed in its path; a Reindeer gallop runs and calms a grump placed on its line (whether it runs, not its timing); `night.wichtel.far` is 1.1 with the Lantern at tier 1; `night.dropped.luck` is 0.1 with the sock at tier 1, read rather than rolled.

Not in scope: the rules' numbers (Vitest owns them), the hut's buying, and screenshots.
Tests: the one Playwright test above, reusing `takeWhenOffered` and `quiet` from the same file.
Tunable: none
