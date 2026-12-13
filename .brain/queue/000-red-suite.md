# Red suite: Playwright finds no tests in a checkout under .claude/worktrees/

kind: defect
done when: the suite passes on origin/main, `bun run check` included, run from a checkout under `.claude/worktrees/`
spec: none

`playwright.config.ts` testIgnore `"**/.claude/**"` (added in fa7c2a2) is matched against absolute paths, so in a checkout under `.claude/worktrees/<agent>/` every spec is ignored and `bun run check` stops with "No tests found". Control by factory item 007's builder on 2026-12-13: `playwright test --list` lists 0 tests with the pattern and 270 with only that pattern changed. Its proposed one-line fix anchors the ignore to the config's folder: `` `${import.meta.dirname}/.claude/**` ``. The ignore must still keep an agent worktree's specs out of a run from the main checkout, which is why fa7c2a2 added it.
Tests: a check that fails while the pattern ignores every spec under `.claude/worktrees/` (for example `playwright test --list` from such a checkout reporting 270, not 0), and the full browser run from the main checkout listing no spec under `.claude/`.
Tunable: none
