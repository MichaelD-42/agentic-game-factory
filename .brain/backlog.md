# Backlog

<!-- `- [ ] item`, newest at the top. Delete an item once it's done or dropped; git history keeps it, and shipped work goes to capabilities.md. -->

- [ ] CI: the boot test loses the WebGL context on GitHub's runner, 2 of 30 runs; last 2026-12-09, run 48236636771 (stuck: the cause, Chrome forced onto Vulkan without a Vulkan driver, is shown only in a local emulation, never on the runner, and the second review found the new test cannot fail against the probe it guards; evidence from the runner needs a CI run, which the factory may not push; branch factory/000-ci-48236636771)
