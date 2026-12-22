# Silent Night: Enchanted Forest Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Night 3 is the enchanted forest with the Grumpy Fir, on a road that can grow, without a saved game losing anything.

**Architecture:** The save keeps each night's state by place name and turns it into bits by night number when read, so every reader keeps
its night numbers. Elves and pets hang on places. The forest is one more row in `NIGHTS`, `PLACES`, `PIECES` and the painting tables, as
the bakery was; its boss is a `General` subclass, its own grump a new kind.

**Tech Stack:** Phaser 4.3, TypeScript, Vitest, Playwright, the painting code in `examples/silent-night/paint/`.

**Spec:** `.brain/specs/2026-12-22-silent-night-three-more-nights-design.md`, its order's step 1.

## Global Constraints

- All paths are under `examples/silent-night/`. Lint limits: 250 code lines a file, 60 a function, complexity 12, no suppressions.
- The night's rules are pure TypeScript and allocate nothing in a step; Phaser only draws.
- Every text has its line in `german.ts`. Grumps are calmed, never hurt.
- A warning is red or ember, a calmed grump pink, yellow is loot alone.
- No old night's numbers in `PLACES` change; each keeps the elves it has today.
- Tap targets are 44 CSS px; everything a key does, a tap does.

## Review Focus

- A save from before the bakery (`road` missing or 5) and one from before the forest (`road` 6): both open with every elf, star, ornament
  and best time on its own place. (Task 1)
- A player who won the lake but not the forest wins the forest: one more pet, no elf twice, the first-win scene once. (Task 2)
- Frost, an ornament and a best time set on the forest stay there after a reload. (Task 1)
- A finger that drags the map starts no night. (Task 3)
- The Fir is calmed while roots are up: none costs a mug afterwards. (Task 6)

### Task 1: Saves by place

**Files:** Modify `home/nights.ts`, `home/stash.ts`, `home/perks.ts` (`Stash`), `night/scene.ts`, `home/scene.ts`, `home/menu.ts`,
`home/corner.ts`, `home/map.ts`. Test `home/stash.test.ts`, `home/nights.test.ts`.

**Interfaces:**

- `NIGHTS: { name: string; where: string; place: Ground }[]`, `Ground` being `Place["ground"]` as a type of its own in `home/nights.ts`.
- `Stash.nights: number` is replaced by `Stash.won: number`, a bit a night, as `frost`, `frosted` and `hung` are.
- `open(k: number, won: number): boolean`, `first(won: number): number`, `count(bits: number): number`, all in `home/nights.ts`; `won`
  is the bits.
- `keep(crumbs: number, won: number, frosted?: number): Stash | undefined`: `won` is the night's number or -1.
- Saved JSON: `{ crumbs, perks, met, wear, cosy, places: { [place]: { won?, frost?, frosted?, hung?, best? } } }`.

- [ ] Tests, seen failing: `{"crumbs":5,"nights":4,"met":4,"road":6,"best":[90,0,0,100,0,0],"hung":9}` reads as woods, village, lake and
      bakery won, ornaments in the woods and the bakery, best 90 and 100 there; the same without `road` as a save from before the bakery
      (four won were woods, village, lake, factory, and the bakery counts as won too); a saved stash read back is equal; an unknown place
      in the save is ignored; `open(k, bits)` is true up to one past the highest won night and false after it; `first` is the lowest night
      that is open and not won, or the last one once all are won.
- [x] Implement; a save from before the longer road starts afresh instead of being converted (the person's call, 2026-12-22).
- [ ] `bun run vitest run examples/silent-night/home`: all pass. `tsc` clean. Commit.

### Task 2: Elves and pets belong to places

**Files:** Modify `home/elves.ts`, `home/household.ts`, `home/scene.ts`, `home/trimmings.ts`, `home/pool.ts`, `night/scene.ts`,
`night/won.ts`, `night/finale.ts`, `night/balance.ts`. Create `home/pets.ts`. Test `home/elves.test.ts`, `night/balance.ts` callers.

**Interfaces:**

- `ELVES[k].place: Ground`; `freed(won: number): number`, how many elves the won nights freed (`home/elves.ts`).
- `PETS: { place: Ground; name: string; sprite: string; home: [number, number] }[]` in `home/pets.ts`; the forest's is
  `{ name: "The owl", sprite: "owl" }`.
- `night(seed, ring, perks, elves, played)`: the fourth argument is the number of freed elves, not of nights won.
- `ELVES_AT: number[]` in `night/balance.ts`: the elves freed before each night, `[0, 1, 2, 2, 3, 4, 5]` with the forest in.

- [ ] Tests, seen failing: with woods, village and lake won, `freed` is 3 whether or not the forest is; a first win of the forest hands
      the won screen the owl and no elf; a first win of the lake hands it Lumi; `met` counts elves and Santa as before.
- [ ] Implement. The hut shows a grump more for each won night up to the six places it has, Santa once the castle is won, and each pet
      won; a tap on the owl turns its head round in four frames.
- [ ] Home units, `company.test.ts` and `hut.spec.ts` pass. Commit.

### Task 3: The map scrolls

**Files:** Modify `home/route.ts`, `home/map.ts`, `home/road.ts`, `home/trail.ts`. Create `home/scroll.ts`. Test `home/route.test.ts`,
`map.spec.ts`, `phone.spec.ts`.

**Interfaces:**

- `route(width, height)` adds `scroll: number`, px the road is longer than the view (0 where it fits). Lying: at least 96 px between two
  places. Upright: at least 92 px.
- `class Scroll { constructor(scene, moved: Container, way: Route); show(k: number): void; dragged: boolean }`: `show` eases night k's
  place into the middle as far as the road's ends let it.

- [ ] Tests, seen failing: with nine nights a 480x270 view has 96 px between places and `scroll` 408; a 960 px wide one has `scroll` 0;
      in the browser at 480 px wide the chosen night's sign lies wholly in view after each arrow key, a 60 px drag moves the road and
      starts no night, and a tap on a place starts it.
- [ ] Implement: sky, title and lines stand still; land, road, places and signs move. A tap counts on release, within 10 px.
- [ ] `map.spec.ts`, `phone.spec.ts`, `ipad.spec.ts`, `lang.spec.ts` pass; look at screenshots of 960x540, 390x844 and 320x568. Commit.

### Task 4: The forest's ground and props

**Files:** Create `paint/forest.ts`, `night/moss.ts` (the ground tile). Modify `home/nights.ts`, `night/places.ts`, `night/grounds.ts`,
`night/furnish.ts`, `night/light.ts`, `paint/night.ts`, `paint/sizes.ts`, `paint/places.ts`, `paint/treasures.ts`, `home/road.ts`,
`german.ts`. Test `night/furnish.test.ts`, `night/places.test.ts`.

- [ ] `NIGHTS` and `PLACES` get the forest as their third row (`ground: "forest"`, sauna, until Task 6 the General as its boss; `pace`
      0.85, `crowd` 110, `late` 180 to start from), and every row after it moves one on.
- [ ] Paint ten kinds of prop or more: old firs in three widths, glowing mushrooms, a mushroom ring, roots, a trunk with a small door and
      a lit window, lanterns in branches, a stump with a candle, fireflies, ferns under snow, a wishing well; the ornament is an owl
      feather; the map's place is a fir with a door.
- [ ] `furnish.test.ts` holds the forest to the rules of the others: ten kinds, 60 px apart, two of a kind 190 px. The night-number tests
      move by one from the lake on, each listed with old and new value for the report.
- [ ] Look at the forest at 960x540 and 390x844: grumps and warnings read against it. Commit.

### Task 5: The sneaky fir

**Files:** Create `night/firs.ts`, `paint/sprigs.ts`. Modify `night/kinds.ts`, `night/horde.ts`, `night/own.ts`, `night/looks.ts`,
`night/waves.ts`, `paint/night.ts`, `night/voices.ts`. Test `night/own.test.ts`, `night/waves.test.ts`.

**Interfaces:** kinds `FIR` (own grump) and `SPRIG` (the march's, calmed by one cookie); `NEARBY = 90` px;
`tray(horde, w, ring, rand, soldiers, kind)`, the bakery passing `BISCUIT`.

- [ ] Tests, seen failing: a fir farther than 90 px stands still and costs nothing; within 90 px it tiptoes at the Humbugs' pace after
      0.5 s; once awake it does not fall asleep again; at most three stand about; it can be hit while it stands; a march is a row of
      sprigs.
- [ ] Implement; asleep it looks like a prop fir and blinks every 2 to 4 s.
- [ ] Units pass, screenshot looked at. Commit.

### Task 6: The Grumpy Fir

**Files:** Create `night/grumpyfir.ts`, `night/roots.ts`, `night/garland.ts` (drawing), `paint/fir.ts`. Modify `night/places.ts`,
`night/boss.ts`, `night/entrance.ts`, `night/voices.ts`, `paint/court.ts`, `paint/paint.ts`, `german.ts`. Test
`night/grumpyfir.test.ts`, `forest.spec.ts`.

**Interfaces:** `class GrumpyFir extends General`, `name` "Grumpy Fir", `called` "Fir", `art` "fir"; `class Roots` with `x`, `y`, `life`
as typed arrays of 9, `warn(fromX, fromY, toX, toY)`, `burst()`, `step(dt)`, `hit(x, y, reach): boolean`; `decked(): number`, 0 to 12.

- [ ] Tests, seen failing: he warns 1 s with a line of nine roots, 16 px apart, through where the Wichtel stands; they come up one after
      another, 0.07 s apart, stay 0.6 s, and each costs at most one mug an attack; a step of 24 px aside is safe; three cones land with
      the warning; touching him costs nothing; `decked()` is 0 at full points, 12 at none, and never falls; once he is calmed no root
      costs a mug.
- [ ] Implement: 210 grump points, 24 px/s, near 130 px, the fight at least 20 s as the others'.
- [ ] Paint him three times the Wichtel's height, with the frames every boss has; baubles and lights hang where `decked()` says; dizzy he
      is tangled in his lights; calmed his star shines.
- [ ] `forest.spec.ts`: the night opens from the map, the boss comes, a win names the owl and the hut shows it after a reload. Commit.

### Task 7: Music

**Files:** Modify `night/tunes.ts`, `night/carols.ts`, `night/bands.ts`, `night/bossbands.ts`, `home/credits.ts`, `CREDITS.md`,
`german.ts`. Test `night/arrange.test.ts`, `music.spec.ts`.

- [ ] Check at a source that Morgen, Kinder, wird's was geben (Carl Gottlieb Hering, 1809) is free to use; else keep the woods on one
      more free carol and say which.
- [ ] The forest plays O Christmas Tree and The Holly and the Ivy, the woods Morgen, Kinder; the Fir's march answers with O Christmas
      Tree in the minor. Every note is in its player's range (`arrange.test.ts`).
- [ ] Render the forest's verses and march and measure: verses -28 to -33 LUFS, march -27.5 to -30, peaks below -11 dBFS. Commit.

### Task 8: Balance, notes, publish

**Files:** Create `night/balance-forest.test.ts`. Modify `night/places.ts`, `CLAUDE.md`, `GAME.md`, `README.md`,
`.brain/backlog.md`, `.brain/capabilities.md`.

- [ ] Tune the forest alone: the clumsy player wins 45 to 70 % on Merry and 75 to 95 % on Cosy, the skilled one on Frost 25 to 60 %, 40
      tries each.
- [ ] The full unit run, the browser suite in two halves, `perf.spec.ts` alone with the forest added.
- [ ] README: seven nights and the forest in the list. Push through the hook, watch the publish, open the live page.
