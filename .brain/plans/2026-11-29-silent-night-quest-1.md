# Silent Night quest 1: the Wichtel walks through an endless snowy forest

Habit: Plan mode. The person approved working the quests autonomously; this plan is the OK step.

## Tasks

1. **Canvas.** `main.ts` art grid 480x270, `pixelArt: true`, `Scale.NONE` with `MAX_ZOOM` (whole
   numbers, x4 at 1920x1080), background night blue. Check: a screenshot fills the window evenly.
2. **Simulation split.** `night/walk.ts`: pure TypeScript, no Phaser. `Wichtel = { x, y, prevX,
prevY, facing }`, `walk(w, mx, my, dt)` moves at `SPEED` (90 px/s), clamps the input vector to
   length 1 (diagonals not faster, a half-pushed stick walks slower), sets `facing` from `mx`.
   Check: `walk.test.ts` in Vitest, written first, red, then green.
3. **Fixed step.** The scene runs `walk` at 60 Hz from an accumulator and draws the sprite
   between `prev` and the current position. Nothing allocated in `update()`. Check: the code
   review reads `update()`.
4. **Input.** Arrow keys and WASD; a floating stick where a pointer lands on the left half, full
   speed at 16 px drag, ring and knob shown only while held (ported from `32955c2`). Check:
   `walk.spec.ts` presses right and drags, reads `window.night.wichtel.x` grow and stop.
5. **Art, pixel art in code.** A 16x16 Wichtel (tall red cap over the eyes, white beard, nose, grey
   tunic, felt boots) with two walk frames and an idle; a fir tree; a snow ground tile with specks.
   Character grids baked into textures at boot (local `bake`, the example's pattern).
6. **Endless forest.** The camera follows the Wichtel with a little lerp, no bounds. Snow is a
   `TileSprite` fixed to the camera whose `tilePosition` follows the scroll. Trees: a fixed pool laid
   out in a 960x540 period by a seeded hash and wrapped around the camera, so the forest never ends
   and never allocates; depth sorted by y so the Wichtel walks behind and in front of trees.
   Check: the spec walks for two seconds and reads the Wichtel still near the screen's centre.
7. **Grading.** `playtest` screenshots (standing, walking, among trees), `game-roaster`,
   `/code-review`; fix accepted findings until they agree. Then `bun run check`, the person plays on
   the dev server, feedback, commit.

You will see: a small red-capped Wichtel on soft snow under the night sky, walking with keys or a
thumb stick through firs that never run out.

## Changed while building, after review

- Canvas: not `Scale.NONE` with `MAX_ZOOM`, but `fit()` in `main.ts`: a whole number of device pixels per
  art pixel and the view grown to fill the window (capped at 960 art px). The roaster found the stick dead
  in the black bars on a phone; the code review found uneven pixels under `Scale.EXPAND`.
- Forest period 1280x1280 instead of 960x540: views wider than 16:9 and portrait phones.
- Tests read `window.game.scene.getScene("night")`, the repo's convention, not `window.night`.
- Camera moved by hand after the step instead of `startFollow`: the snow drew one frame behind.
- Added from the roasts: night colours, thickets with big firs, footprints, see-through trees in front of
  the Wichtel, a breathing idle, the pixel stick.
