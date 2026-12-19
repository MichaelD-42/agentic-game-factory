# Silent Night evolution juice: implementation plan

**Goal:** evolutions that can be planned for, are explained, land as a payoff and look different.

**Spec:** `.brain/specs/2026-12-19-silent-night-evolution-juice-design.md`. Run in one session
(superpowers:executing-plans), each task test first. Paths are under `examples/silent-night/`.

**Constraints:** no grump points, reach or timing change; plain gifts look as before; drawing allocates
nothing per frame; files stay under 250 code lines, functions under 60 and complexity 12.

**Review focus**

- A partner unbought, or banished this night: no hint names it.
- Quick hands pairs with two carried gifts: it names the one at the higher tier.
- The longest card (Snowball fight, its pair on three lines) stays inside 144 px.
- An evolution taken while its gift flies: no burst at the origin, no jump of the cane.
- Shake switched off: taking an evolution shakes nothing.

- [x] **1. Card words.** Create `night/faces.ts` (no Phaser) from the tables and `label` in `night/cards.ts`:
      `CARDS: Record<Upgrade, Card>`, `label(u, tiers)`, `hint(u, n: { tiers; pool }): string`, the pair for an
      evolution. Test `night/faces.test.ts`: every rule of the spec's "Cards" section and the review focus.
- [x] **2. Cards.** `night/cards.ts`: `H` 144, a fourth text for `hint` aligned to the card's bottom, plum fill
      for an evolution, redrawn by `deal` so a Banish updates both. Test: `evolutions.spec.ts` reads both lines.
- [x] **3. The moment.** `evolve` in `night/sound.ts`; `NightScene.joy(icon, evolved)` bursts 90 and shakes.
      Test: `sound.played.evolve` is 1, `take` 0, 90 sparks alive, the view shakes; with the switch off it does not.
- [x] **4. Flashes.** `calmQuietly` in `night/cookies.ts`: `calmBy` that leaves the flash of all but a boss.
      Used by the Sleigh bells and the herd's side lines; the Northern lights restore the flashes after a pulse. Tests in `bells.test.ts` and `reindeer.test.ts`.
- [x] **5. Glitches.** `Cane.whirling` and `Hug.landed`, read by `night/shine.ts` in place of the tiers. Tests
      in `glitter.test.ts` (the cane never moves more than its flight's step) and `snowball.test.ts`.
- [x] **6. Looks.** `night/shine.ts` (lights, parade, whirl), `night/gleam.ts` (garland, northern star), textures
      in `night/art.ts` and `night/trinkets.ts`. Test: trail dots at both canes; a screenshot of each, judged by eye.
- [x] **7. Finish.** `perf.spec.ts`, `CLAUDE.md`, `.brain/` records, `bun run check`, commit.
