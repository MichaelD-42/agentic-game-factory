# Silent Night quest 5: night clock, spawn table, marching nutcrackers — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A night clock and a by-the-minute spawn table replace the spawn ramp, and from minute 2 rows of nutcrackers march straight across the view.

**Architecture:** The night stays a pure TypeScript simulation (`examples/silent-night/night/`); Phaser only draws. The Horde pool gains a kind and a march velocity per slot, so every gift, bump and draw loop covers nutcrackers unchanged. A new `waves.ts` holds the table and the row spawner; `stepNight` reads the current row.

**Tech Stack:** TypeScript, Phaser 4.2.1, Vitest, Playwright, Bun.

**Spec:** `.brain/specs/2026-11-30-silent-night-quest-5-design.md`

## Global Constraints

- `update()` and `stepNight` allocate nothing: typed arrays and fields made once (repo `CLAUDE.md`).
- Code limits: 250 lines per file, 60 per function, complexity 12, block depth 3, 5 parameters.
- Grumps are pacified, never hurt: no "kill", "die" or "enemy death" in names or text.
- Pixel art drawn in code from character grids, palette in `night/art.ts`; nothing from books, films or other games.
- Playwright runs against `dist/`: `bun run build` before a spec. The gate (`bun run check`) runs outside the sandbox, its log outside the checkout.
- Commit with named paths only; do not push (the person holds the push).

## Review Focus

- A row that spawns into a nearly full pool: spawns what fits, `horde.count` never passes `MAX`. Test in Task 2.
- A restarted night (after the sleepy screen) starts at 0:00, wave 0, no nutcrackers. Test in Task 2.
- Gifts on nutcrackers: three plain cookies calm one, and a calmed one walks off and frees its slot. Test in Task 1.
- A nutcracker that marched far past the Wichtel frees its slot instead of returning to the ring. Test in Task 1.
- The clock stays top centre after the window is resized. Screenshot in Task 3.

---

### Task 1: Horde kinds and marching

**Files:**

- Modify: `examples/silent-night/night/horde.ts`
- Test: `examples/silent-night/night/horde.test.ts`

**Interfaces:**

- Produces: `export const HUMBUG = 0, NUTCRACKER = 1`; `export const NUT_GRUMP = 6`, `MARCH = 30` (px/s); `Horde.kind: Uint8Array`, `Horde.vx`, `Horde.vy: Float32Array`; `Horde.spawnAt(x: number, y: number, kind = HUMBUG, vx = 0, vy = 0): boolean`; `Horde.full(i: number): number` (the grump points slot i started with).

- [ ] **Step 1: Write the failing tests** in `horde.test.ts`:
  - `"a grumpy nutcracker marches its line and ignores the Wichtel"`: spawn a nutcracker at (0, 0) with velocity (30, 0), step 1 s with the Wichtel at (0, 100); expect x ≈ 30, y ≈ 0.
  - `"a nutcracker far past the Wichtel frees its slot"`: ring 100, nutcracker at 250 px marching away; one step; `alive[i] === 0`, `count` down by one.
  - `"three plain cookie hits calm a nutcracker"`: `hit(i, 2)` twice returns false, the third returns true; `full(i) === 6`.
- [ ] **Step 2:** `bunx vitest run examples/silent-night/night/horde.test.ts` → the three fail (no `NUTCRACKER` export).
- [ ] **Step 3: Implement** in `horde.ts`. Grumpy nutcrackers move by `(vx, vy)`; past `2 * ring` they free the slot (no return to the ring); calm ones walk off as Humbugs do. `spread` stays for both kinds.
- [ ] **Step 4:** `bun run test` → all pass.
- [ ] **Step 5: Commit** `horde.ts`, `horde.test.ts`: "Silent Night: the horde knows nutcrackers that march a line".

### Task 2: Spawn table, rows and the night

**Files:**

- Create: `examples/silent-night/night/waves.ts`, `examples/silent-night/night/waves.test.ts`
- Modify: `examples/silent-night/night/night.ts` (drop `SPAWN_EVERY`, `RAMP`, `FLOOR`, the shortcut comment)

**Interfaces:**

- Consumes: Task 1's `spawnAt(x, y, NUTCRACKER, vx, vy)`, `MARCH`.
- Produces: `export const WAVES: readonly { gap: number; march: number; soldiers: number }[]` with gap `2.5, 2.0, 1.6, 1.3, 1.1, 0.9`, march `0, 0, 20, 15, 12, 10`, soldiers `0, 0, 5, 6, 7, 8`; `export function wave(clock: number): number` (row index, held after the last); `export function marchRow(horde: Horde, w: Wichtel, ring: number, rand: Random, soldiers: number): number` (spawned count); `Night.wave: number`, `Night.marchIn: number`.

- [ ] **Step 1: Write the failing tests** in `waves.test.ts`:
  - `"the table row by the minute, held after the last"`: `wave(0) === 0`, `wave(119) === 1`, `wave(120) === 2`, `wave(3600) === WAVES.length - 1`.
  - `"a row of soldiers 14 px apart marches at the Wichtel's side"`: `marchRow(..., 5)` returns 5; five slots of kind `NUTCRACKER`, speed `MARCH`, all with the same velocity; neighbours 14 px apart; the line through the row's middle along its velocity passes within 40 px of the Wichtel.
  - `"a row into a nearly full pool spawns what fits"`: fill to `MAX - 2`, `marchRow(..., 5) === 2`, `count === MAX`.
  - `"no nutcracker before minute 2, a row at minute 2"`: a fresh `night(1, 300)` with `n.joy = -Infinity`, step to 119 s: no slot of kind `NUTCRACKER`; step past 120 s: some; `n.wave === 2`.
  - `"a fresh night starts at wave 0"`: `night(1, 300).wave === 0`, `clock === 0`.
- [ ] **Step 2:** `bunx vitest run examples/silent-night/night/waves.test.ts` → fail (no module).
- [ ] **Step 3: Implement** `waves.ts` and wire `stepNight`: `n.wave = wave(n.clock)`; the Humbug gap from `WAVES[n.wave].gap`; while `march > 0`, `marchIn` counts down from 0 so a row marches as minute 2 starts, then every `march` s. A row: a random angle on the ring, heading at the Wichtel, its middle shifted sideways by up to ±40 px, soldiers spread 14 px apart across the heading.
- [ ] **Step 4:** `bun run test` → all pass (the existing sleep test keeps `n.joy = -Infinity`).
- [ ] **Step 5: Tune with a throwaway probe** (a `*.test.ts` deleted after): 5 seeds, a still bot taking the first card; target asleep before 180 s on most seeds. Adjust only the table's numbers; record the measured times for Task 4.
- [ ] **Step 6: Commit** `waves.ts`, `waves.test.ts`, `night.ts`: "Silent Night: a spawn table by the minute, nutcracker rows from minute two".

### Task 3: Drawing — nutcrackers, grump bars, the clock

**Files:**

- Create: `examples/silent-night/night/nutcrackers.ts` (sprite grids, like `humbugs.ts`), `examples/silent-night/waves.spec.ts`
- Modify: `night/art.ts` (bake nutcrackers; grump bars by eighths `bar-1` … `bar-7`), `night/crowd.ts` (texture, flip and bar by kind), `night/hud.ts` (`clock(seconds: number)`), `night/scene.ts` (call it)

**Interfaces:**

- Consumes: Task 1's `kind`, `vx`, `full(i)`; Task 2's `Night.wave`.
- Produces: textures `nut-0`, `nut-1`, `nut-0-calm`, `nut-1-calm`; `Hud.clock(seconds: number): void`.

- [ ] **Step 1: Write the failing spec** `waves.spec.ts`: `"at minute two the wave changes and nutcrackers march in"`: set `night.safe = 999`, `night.clock = 119.5`; wait until `night.wave === 2` and some alive slot has `kind === 1`.
- [ ] **Step 2:** `bun run build && bunx playwright test examples/silent-night/waves.spec.ts` (outside the sandbox) → passes only once Task 2 is in, so run it before Step 3's drawing to see it already green, then break `wave()` to return 0 once and see it fail; restore.
- [ ] **Step 3: Implement** the sprite (16 px tall: tall black hat, red coat, white trousers, square jaw; calm: smiling, pink cheeks), crowd by kind (a nutcracker faces its `vx`), bars by `Math.round(8 * grump / full)`, the HUD clock `m:ss` top centre in candle yellow, text and x rewritten only when the second changes.
- [ ] **Step 4:** playtest: screenshot at 2:00 with a row on screen, one after a resize; console without errors.
- [ ] **Step 5: Commit** the five files: "Silent Night: nutcrackers drawn, grump bars by eighths, the night clock".

### Task 4: Close the quest

**Files:**

- Modify: `examples/silent-night/CLAUDE.md` (replace the Spawns line, one line each), `examples/silent-night/GAME.md` (quest 5 `- [x]`, `Habit: Grill me.` and one learned sentence), `.brain/` journal, backlog, capabilities

- [ ] **Step 1:** run the `game-roaster` agent; accept or reject each finding with a reason.
- [ ] **Step 2:** `/simplify`, then `/code-review` on the quest's commits; fix accepted findings.
- [ ] **Step 3:** `bun run check` outside the sandbox → exit 0.
- [ ] **Step 4: Commit** the docs with named paths; `git log -1` names quest 5. No push.
