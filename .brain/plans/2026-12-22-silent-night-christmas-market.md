# Silent Night: Christmas Market Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Night 5 is the Christmas market with the Grumpy Carousel, and winning it brings a little wooden horse to the hut.

**Architecture:** One more row in `NIGHTS`, `PLACES`, `TUNES`, `PETS` and the painting tables, as the enchanted forest was. The boss is a
`General` subclass whose horses are `Notes`, so the sim's players and `night/boss.ts` know them already; its own grump is a new kind with
a timed act beside the sledge charger's.

**Tech Stack:** Phaser 4.3, TypeScript, Vitest, Playwright, the painting code in `examples/silent-night/paint/`.

**Spec:** `.brain/specs/2026-12-22-silent-night-three-more-nights-design.md`, its order's step 2.

## Global Constraints

- All paths are under `examples/silent-night/`. Lint limits: 250 code lines a file, 60 a function, complexity 12, no suppressions.
- The night's rules are pure TypeScript and allocate nothing in a step; Phaser only draws.
- Every text has its line in `german.ts`. Grumps are calmed, never hurt.
- A warning is red or ember, a calmed grump pink, yellow is loot alone; no prop looks like a gift, crumb, mug or bell.
- No old night's numbers in `PLACES` change; each keeps the elves it has today. Code and tests name a place, never its number.

## Review Focus

- A save with the lake and the bakery won, made before the market: the market is open, nothing else moves. (Task 1)
- He stands with his back to the gap as the Carousel starts: he can still walk there in time. (Task 4)
- The Carousel is calmed while horses are out: none costs a mug afterwards. (Task 4)
- The apple rolls back over the spot he stepped to. (Task 3)
- Eight signs on the map on a 320 px phone and on 960x540: the chosen one stands whole in view. (Task 1)

### Task 1: The road gets its eighth night

**Files:** Modify `home/nights.ts`, `night/places.ts`, `home/road.ts`, `paint/places.ts`, `german.ts`, `night/grounds.ts`. Test
`home/nights.test.ts`, `home/stash.test.ts`, `map.spec.ts`, `phone.spec.ts`.

- [ ] `Ground` gains `"market"`, `NIGHTS` "The market" ("Der Markt") after the lake, `PLACES` its row: `pace` 0.85, `crowd` 110, `late` 180,
      crew `[SLEEPYHEAD]`, a cocoa stand (`STANDS`), the General as its boss until Task 4.
- [ ] Test, seen failing: a save with woods to bakery won but no `market` reads with the market open and not won, five elves' places kept.
- [ ] Tests that count nights change by one, each listed with its old and new value. Commit.

### Task 2: Its ground and props

**Files:** Create `paint/market.ts`, `night/cobbles.ts`. Modify `night/furnish.ts`, `night/light.ts`, `paint/night.ts`, `paint/sizes.ts`,
`paint/treasures.ts`. Test `night/scenery.test.ts`, `scenery.spec.ts`.

- [ ] Paint ten kinds or more: stalls with striped roofs (three looks), strings of lights on poles, a big wheel, a sausage grill, a stand
      with gingerbread hearts, a tree in the square, a barrel table, a hay bale, a puppet theatre, a signpost, a chestnut oven; the
      ornament is a gingerbread heart; cobbles under trodden snow; the map's place is a striped stall.
- [ ] `scenery.test.ts` holds it to the other nights' rules. Look at 960x540 and 390x844. Commit.

### Task 3: The toffee apple and the almonds

**Files:** Create `night/apples.ts`, `paint/sweets.ts`. Modify `night/kinds.ts`, `night/horde.ts`, `night/own.ts`, `night/stunts.ts`,
`night/gaps.ts`, `night/looks.ts`, `night/waves.ts`. Test `night/apples.test.ts`, `own.spec.ts`.

**Interfaces:** kinds `APPLE` (own) and `ALMOND` (marches, calmed by one cookie, in `meek`); `roll(h, i, way, dt): boolean` as `dash` in
`night/acts.ts`; `rollLeft(act)`.

- [ ] Tests, seen failing: it stops 110 px off and wobbles 0.8 s; it rolls 165 px at 150 px/s along the line it aimed, waits 0.35 s, and
      rolls the same line back; then it rests 1.2 s; one who steps 24 px aside is touched by neither pass; at most three about; a march is
      a swarm of almonds, as many as soldiers and half as many again.
- [ ] Implement; the line shows red as the sledge charger's, until it has rolled back. The sim's players see both passes. Commit.

### Task 4: The Grumpy Carousel

**Files:** Create `night/carousel.ts`, `night/merry.ts` (drawing the ring's warning), `paint/carousel.ts`. Modify `night/places.ts`,
`night/voices.ts`, `paint/court.ts`, `paint/paint.ts`, `german.ts`. Test `night/carousel.test.ts`, `market.spec.ts`.

**Interfaces:** `class Carousel extends General`, `name` "Grumpy Carousel", `called` "Carousel", `art` "carousel", `sent` "woodhorse";
`SLOTS = 12` directions, `GAP = 3` of them empty; `gap: number`, the angle of the gap's middle.

- [ ] Tests, seen failing: he warns 1 s; nine horses leave him evenly but for one gap of three; a second ring follows 0.7 s later, its gap
      one slot on; they fly 80 px/s for 2.8 s; the gap opens 60 degrees to one side of the Wichtel, and one who walks there from where he
      stood is not touched; touching the Carousel costs nothing; once he is calmed no horse costs a mug.
- [ ] Implement: 210 grump points, 22 px/s, near 130 px, the fight at least 20 s.
- [ ] Paint him: a striped roof with a flag, horses on poles, the scowl on his drum; he turns faster as he warns, reels while dizzy,
      and calmed grumps ride him once he smiles. A portrait.
- [ ] `market.spec.ts`: the night opens from the map, the boss comes, a win names the horse, the hut shows it after a reload. Commit.

### Task 5: The wooden horse

**Files:** Modify `home/pets.ts`, `home/household.ts`, `paint/pets.ts`, `german.ts`. Test `market.spec.ts`.

- [ ] It stands on the hut's floor clear of door, elves and lodgers on every screen; a tap rocks it to and fro three times. Commit.

### Task 6: Music

**Files:** Modify `night/tunes.ts`, `night/carols.ts`, `night/bands.ts`, `night/bossbands.ts`, `home/credits.ts`, `CREDITS.md`,
`german.ts`.

- [ ] Check at a source that Kling, Glöckchen, klingelingeling and Fröhliche Weihnacht überall are free to use; else another free carol,
      said in the report.
- [ ] A barrel organ leads; the Carousel's march is a waltz that turns faster and faster in the picture, not in tempo. Loudness as the
      other nights'. Commit.

### Task 7: Balance, notes, publish

- [ ] `night/balance-market.test.ts`; the clumsy player with the hut's perks wins 45 to 70 % on Merry and 75 to 95 % on Cosy, the skilled one
      on Frost 25 to 60 %, 40 tries each.
- [ ] All units, the browser suite, `perf.spec.ts` alone; `CLAUDE.md`, `GAME.md`, README (eight nights), backlog, capabilities. Publish.
