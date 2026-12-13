# Silent Night: the intro's Humbug King is the same sprite as night 5 and the ending

kind: feature
done when: `examples/silent-night/intro.spec.ts` opens the intro and, in each of beats 2, 3 and 4, finds the King actor's texture key starting with `king` and no stage actor using `humbug-0-0-0` or `crown`; it fails against the code before the change; screenshots of beats 2 to 4 pass `.brain/rubrics/art.md`; `bun run check` passes
spec: none

The intro (`night/intro.ts`) draws the King as `humbug-0-0-0` at scale 3 with the separate gold `crown` image. Draw him with `king` from `night/kings.ts` instead, at scale 1, not mirrored, as `night/ending.ts` does.

- Beat 2: he strides in on two new globe-less frames added to `kings()` (`king("grumpy", 1)` and `king("grumpy", 2)`, one new key each), switched with the existing `stepping()` as the grumps are. Night 5's `king-<face>-<legs>` frames carry the globe and are not reused.
- Beat 4: he strides off right on the same two frames; the globe, star and Aino move along as now.
- `show()` resets him to the standing `king` texture, so a key that skips a beat mid-stride leaves beats 3 and 4 opening on him standing.
- The globe stays at scale 2 and floating, so the star and Aino still fit inside; it moves to just above his right glove (screen left).
- Delete the `crown` texture and its `CROWN` grid from `night/elves.ts`, and its mention in that file's header comment: the intro is its only user.

Not in scope: night 5, the ending, the captions, the grumps, the music and beats 1 and 5.
Tests: one Playwright spec, `examples/silent-night/intro.spec.ts`, reaching the intro the way `menu.spec.ts` does and reading the `intro` scene's King actor and stage children through `window.game`; it takes the beat 2 to 4 screenshots with `shot` from `steps.ts`. No unit test: the change is art and placement.
Tunable: `GLOBE_X` 30 to 58, `GLOBE_Y` -10 to 10, `KING_X` 80 to 110 (stage px, as in intro.ts). Bar, on the beat 3 and 4 screenshots: the glass clears the King's crown and eyes, the star and Aino sit fully inside the glass, the globe clears the Wichtel, and the King clears the caption.
