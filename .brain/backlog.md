# Backlog

<!-- `- [ ] item`, newest at the top. Delete an item once it's done or dropped; git history keeps it, and shipped work goes to capabilities.md. -->

<!-- The person's order, 2026-12-20: the numbered items, in that order; the rest after. Silent Night is a seasonal fun game for the agentic-game-factory challenge, not a product. -->

- [ ] Silent Night on a real iPad, in Safari, sound included: only the person can; `ipad.spec.ts` plays it by touch in Chrome
- [ ] Flaky: browser tests of Silent Night that failed in full runs with 14 browsers or a busy machine and passed alone (elves, lake, map, menu, sound, hut, castle, deliveries, ending and general.spec.ts, and the first test of every browser; seen 2026-12-12 to 2026-12-20, causes not established): with 6 browsers (`playwright.config.ts`) none failed in 1 full run of 340 tests on 2026-12-20; delete this line if the next full runs stay clean, or name the test that fails
- [ ] Flaky: tests/boot.spec.ts "/starter/ boots and renders" failed in CI (Pages run 50380499854, attempt 1, 2026-12-18) with "WebGL: CONTEXT_LOST_WEBGL: loseContext: context lost" and "WebGL Context lost. Renderer disabled" in the console on a commit that changed only .brain/ files; the re-run of the failed job passed; seen once
- [ ] Flaky: `bun run mutation --mutate examples/silent-night/night/score.ts` exited 1 once with its cause lost (its log was overwritten) and passed alone 3 of 3; met by item 001 on 2026-12-12
- [ ] CI: the boot test loses the WebGL context on GitHub's runner, 2 of 30 runs; last 2026-12-09, run 48236636771 (stuck: the cause, Chrome forced onto Vulkan without a Vulkan driver, is shown only in a local emulation, never on the runner, and the second review found the new test cannot fail against the probe it guards; evidence from the runner needs a CI run, which needs a push; branch ci-48236636771)
