# Silent Night: decisions

- After each quest's playtest, run the `game-roaster` agent (`.claude/agents/game-roaster.md`) and
  accept or reject each finding with a reason, like a review finding.
- Playwright runs against `dist/` (`scripts/preview.mjs`): run `bun run build` before a spec, or it tests the old game.
- The night is a pure TypeScript simulation on a fixed step (positions, circles, grump bars); Phaser only
  draws and reads input. That keeps the balance sim and the rules in Vitest, and 200 grumps off Arcade bodies.
- Tests: rules and the balance sim in Vitest beside the code, one Playwright spec per rule reading
  `window.game`, the `playtest` skill's screenshots after every visible change, `game-review` before sharing.
- Grumps are pacified, never hurt: no blood, no death, no "kill" in text or names. "Grinch" is a trademark: the horde is the Humbugs.
