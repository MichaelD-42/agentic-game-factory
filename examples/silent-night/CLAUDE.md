# Silent Night: decisions

- After each quest's playtest, run the `game-roaster` agent (`.claude/agents/game-roaster.md`) and
  accept or reject each finding with a reason, like a review finding.
- Controls: arrow keys or WASD; touch is a floating stick centred where a pointer lands on the left
  half, full speed at 16 px drag, ring and knob shown only while held (`main.ts`).
- Wichtel walks at 80 px/s, diagonals normalised; tests read `window.wichtel`.
- Playwright runs against `dist/` (`scripts/preview.mjs`): run `bun run build` before a spec, or it tests the old game.
