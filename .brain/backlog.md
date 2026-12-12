# Backlog

<!-- `- [ ] item`, newest at the top. Delete an item once it's done or dropped; git history keeps it, and shipped work goes to capabilities.md. -->

- [ ] Flaky: examples/silent-night/general.spec.ts "the edge arrow points to the General while he is off screen" failed in 1 of 1 full browser run on the untouched worktree and passed alone 3 of 3; met by factory item 003 on 2026-12-12
- [ ] Silent Night's intro draws the Humbug King as a Humbug scaled 3x with the gold crown, while the ending and night 5 draw `king` from `night/kings.ts` (48x64 px, ice-blue crown): the intro's King could use the new sprite so he looks the same throughout
- [ ] Flaky: examples/silent-night/night/balance.test.ts "the night after 3 won ones, against the Clockwork Colonel" hit 5000 ms timeouts in 9 cases (ring 291 seed 8, ring 567 seeds 1-4 and 6-9) in 1 of 2 full-suite runs and passed alone 3 of 3; met by factory item 001 on 2026-12-12
- [ ] Flaky: `bun run mutation --mutate examples/silent-night/night/score.ts` exited 1 once with its cause lost (its log was overwritten) and passed alone 3 of 3; met by factory item 001 on 2026-12-12
- [ ] CI: the boot test loses the WebGL context on GitHub's runner, 2 of 30 runs; last 2026-12-09, run 48236636771 (stuck: the cause, Chrome forced onto Vulkan without a Vulkan driver, is shown only in a local emulation, never on the runner, and the second review found the new test cannot fail against the probe it guards; evidence from the runner needs a CI run, which the factory may not push; branch factory/000-ci-48236636771)
