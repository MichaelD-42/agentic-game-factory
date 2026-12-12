# Silent Night: the ending

kind: feature
done when: a Playwright test with a save of `nights` 5 presses E in the hut, reads the ending's five captions in order and lands in the credits; a test with `nights` 4 reads no "E: ending" in the hut
spec: .brain/specs/2026-12-12-silent-night-night-5-design.md

The ending scene of the spec's "The ending" section: five beats like the intro's, each an animated sprite moment with one caption line, then the credits, then the hut; and "E: ending" in the hut once `nights` is 5 or more. It draws Santa, the sleigh and the Humbug King (48x64 px, grumpy and smiling), which item 004 reuses. Night 5 itself is item 004; until then only a save reaches the ending.
Tests: a new `examples/silent-night/ending.spec.ts` for the two done-when checks, reading the caption from the scene as `intro`'s tests do; the hut's existing tests stay green.
Tunable: none
