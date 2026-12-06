# The example's autopilot reaches the laptop from every start delay

kind: defect
done when: `bunx playwright test tests/autopilot.spec.ts` passes with the delay table holding every start delay that lost all lives in the sweep, and a one-off sweep of start delays 200–440 ms in 8 ms steps reaches the laptop every time
spec: none

The bot in `tests/game.ts` (`startAutopilot`) loses all three lives at x = 8062, just before the laptop, for 3 of 31 start delays between 200 and 440 ms (measured 2026-12-03), so a full gate fails now and then. Trigger: run the sweep and note the delays that end in GAME OVER. Fix the bot, not the level: after a death, vary its timing (for example, wait a few frames before running on) so it does not repeat the same meeting with the bug. Leave the game code in `examples/present/` alone.
Tests: add the losing delays to the `[delay, width, height, touch]` table in `tests/autopilot.spec.ts` first and see them fail; the bot change is in `startAutopilot` in `tests/game.ts`.
