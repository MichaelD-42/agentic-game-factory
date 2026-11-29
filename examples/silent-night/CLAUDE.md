# Silent Night: decisions

- After each quest's playtest, run the `game-roaster` agent (`.claude/agents/game-roaster.md`) and
  accept or reject each finding with a reason, like a review finding.
- Playwright runs against `dist/` (`scripts/preview.mjs`): run `bun run build` before a spec, or it tests the old game.
- The night is a pure TypeScript simulation on a fixed step (positions, circles, grump bars); Phaser only
  draws and reads input. That keeps the balance sim and the rules in Vitest, and 200 grumps off Arcade bodies.
- Tests: rules and the balance sim in Vitest beside the code, one Playwright spec per rule reading
  `window.game`, the `playtest` skill's screenshots after every visible change, `game-review` before sharing.
- Grumps are pacified, never hurt: no blood, no death, no "kill" in text or names. "Grinch" is a trademark: the horde is the Humbugs.
- Canvas: 480x270 art grid at a whole number of device pixels per art pixel (`zoomFor` in `view.ts`), the view
  never smaller than 480x270 and grown on the longer side to fill the window, capped at 960 art px a side; `pixelArt`. Not the example's FIT.
- Controls: arrow keys or WASD; touch is a floating stick centred where a pointer lands on the left half, full speed at
  16 px drag (`night/stick.ts`). The Wichtel walks at 90 px/s, input clamped to length 1.
- The camera is moved by hand in `NightScene.update()` after the step, never `startFollow`: the snow, trees and
  footprints must draw at the same frame's scroll. Depth is screen y (`y - cam.scrollY`).
- Tests reach state through `window.game.scene.getScene("night")` (public `wichtel`).
- Trees never block the Wichtel: the field stays open, as in the reference survivors-likes.
