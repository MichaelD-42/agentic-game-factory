---
name: free-an-elf
description: Adds an elf to Silent Night that a won night frees: her row, her sprite, her two lines in the hut, the gift she adds to the level-up pool, and the tests. Use for "free an elf", "add an elf", or any quest that frees one (Aino, Eetu, ...).
---

# Free an elf

The k-th row of `ELVES` in `examples/silent-night/home/elves.ts` is freed once the save's `nights`
(nights won, `home/stash.ts`) reaches k. A freed elf stands in the hut's yard, says her two lines
there, and her gift joins the level-up pool. Paths below are inside `examples/silent-night/`.

1. Row: append `{ name, sprite, home, lines, gift }` to `ELVES`, `home` her spot in the
   yard. Each line is one sentence; the newest elf's name and lines wrap at 21
   characters left of the yard, and must stay within 6 rows or they reach the perk cards. Done
   when `bun run lint` passes.
2. Sprite: a 16 px wide character grid in `night/elves.ts`, keys from `PALETTE` in `night/art.ts`,
   a `k` outline, an elf's pointed green cap so she never reads as the Wichtel; `elves()` returns
   it and `bake` draws it. Done when the hut screenshot shows her beside the hut.
3. Gift: add its key to `UPGRADES` and `GIFTS` in `night/gifts.ts` and its tier to `tiers()`;
   `night()` leaves an elf's gift out of `pool` until she is freed. Its rule is a class with
   `step(w, horde, crumbs, tier, dt)` that returns the Humbugs it calmed (as `Aura` in
   `night/glitter.ts`), stepped in `stepNight`, drawn with images made once in `night/shine.ts`, and
   its card is a row of `CARDS` in `night/cards.ts`. Done when a test in `night/gifts.test.ts` shows its
   rule calms a Humbug with the grumps moving (a held crowd hides a gift that misses where they
   walked), `night(seed, ring, perks, k - 1).pool` lacks it, and the whole file passes.
4. Spec: in `elves.spec.ts`, a test starts from a save with `nights` at k - 1, wins a night with `win` from `steps.ts`, and reads her in `HomeScene.elves` and her gift in
   the night's pool. Run it once with the win left uncounted and see it fail.
5. Playtest the hut after the win and a level-up offering her card; open both screenshots. Done when
   her lines fit on screen and the card's text stays inside its frame.
