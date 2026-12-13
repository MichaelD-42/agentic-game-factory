# Backlog

<!-- `- [ ] item`, newest at the top. Delete an item once it's done or dropped; git history keeps it, and shipped work goes to capabilities.md. -->

- [ ] unit/playwright-ignore.test.mjs registers afterAll after its module-level fixture setup, so a throw in the setup leaks the fixture folder under .test-fixtures/, and its rmSync lacks force: true (found by the mattpocock-skills:code-review review of factory item 000)
- [ ] Flaky: examples/silent-night/castle.spec.ts "after the 4th delivery the Humbug King wakes and passes through all three phases, each with its attack" timed out in 1 of 1 full browser run and passed alone 3 of 3; met by factory item 000 on 2026-12-13
- [ ] Flaky: examples/silent-night/deliveries.spec.ts "at 0:15 a chimney and its sleigh light; fetching the gift and standing in the chimney delivers and showers crumbs" timed out in 1 of 1 full browser run and passed alone 3 of 3; met by factory item 000 on 2026-12-13
- [ ] Flaky: examples/silent-night/ending.spec.ts "with night 5 won, E in the hut plays the ending's five beats, then the credits" failed in 1 of 1 full browser run and passed alone 3 of 3; met by factory item 000 on 2026-12-13
- [ ] Flaky: examples/silent-night/general.spec.ts "after the last delivery the General telegraphs, charges and stands open, and pacifying him wins the night" failed in 1 of 1 full browser run and passed alone 3 of 3; met by factory item 000 on 2026-12-13
- [ ] Flaky: examples/silent-night/factory.spec.ts:79 (Clockwork Colonel phases) timed out on "march" in 1 of 1 full browser run and passed alone 3 of 3; met by factory item 007's builder on 2026-12-13
- [ ] Flaky: examples/silent-night/general.spec.ts "the edge arrow points to the General while he is off screen" failed in 1 of 1 full browser run on the untouched worktree and passed alone 3 of 3; met by factory item 003 on 2026-12-12
- [ ] Flaky: examples/silent-night/night/balance.test.ts "the night after 3 won ones, against the Clockwork Colonel" hit 5000 ms timeouts in 9 cases (ring 291 seed 8, ring 567 seeds 1-4 and 6-9) in 1 of 2 full-suite runs and passed alone 3 of 3; met by factory item 001 on 2026-12-12
- [ ] Flaky: `bun run mutation --mutate examples/silent-night/night/score.ts` exited 1 once with its cause lost (its log was overwritten) and passed alone 3 of 3; met by factory item 001 on 2026-12-12
- [ ] CI: the boot test loses the WebGL context on GitHub's runner, 2 of 30 runs; last 2026-12-09, run 48236636771 (stuck: the cause, Chrome forced onto Vulkan without a Vulkan driver, is shown only in a local emulation, never on the runner, and the second review found the new test cannot fail against the probe it guards; evidence from the runner needs a CI run, which the factory may not push; branch factory/000-ci-48236636771)
