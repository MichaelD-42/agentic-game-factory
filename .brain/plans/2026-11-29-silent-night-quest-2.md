# Silent Night quest 2: Humbugs waddle in; bumps cost cocoa; empty cocoa is the sleepy screen

Habit: Test first. Every rule gets a failing test before its code.

## Tasks

1. **Seeded randomness.** `night/random.ts`: a tiny seeded generator (mulberry32), so the simulation
   replays exactly in tests and in the quest-6 balance sim. Check: same seed, same numbers.
2. **The horde, pure TypeScript.** `night/horde.ts`: a fixed pool of 200 Humbugs in typed arrays
   (x, y, alive). Spawn on a ring just outside the view (radius from the view size), one every 1.2 s
   plus six at the start; each walks straight at the Wichtel at 40 px/s (his 90 leaves room to
   escape); neighbours push apart so a crowd reads as many; one left far behind (over twice the ring)
   moves to the ring ahead. Check: `horde.test.ts`, written first: spawns outside the view, closes in,
   never passes the cap, crowds keep a gap.
3. **Cocoa and bumps.** `night/night.ts`: the night's state (Wichtel, horde, cocoa 5, safe timer,
   asleep) and `stepNight()`. A Humbug touching him (circles of 6 px) costs one cocoa, then 1 s of
   safety; the Humbug is pushed back. Cocoa 0: asleep, the simulation stops. Check: `night.test.ts`,
   written first: standing still, cocoa falls one bump at a time, never twice inside the safe second,
   and he falls asleep.
4. **Draw the horde.** A Humbug sprite, original: a round fuzzy grey-green grump (`#6b7f6a`) with heavy
   eyebrows, a frown and little feet, two waddle frames, facing the Wichtel; 200 images made once in
   `create()`, shown per living Humbug, depth by screen y.
5. **Juice on a bump.** Camera shake, a red flash, the Wichtel blinking while safe.
6. **HUD.** Five cocoa mugs top left, drawn in code; an emptied mug turns grey.
7. **Sleepy screen.** A `sleepy` scene launched over the paused night: "Too sleepy..." and "An elf
   carries you home." in the bundled Press Start 2P font; any key or tap starts a fresh night.
   Check: `sleepy.spec.ts`, written first: places a Humbug on the Wichtel with one cocoa left, reads
   the sleepy scene active, presses a key, reads a fresh night with five cocoa.
8. **Grading.** Playtest screenshots (horde closing in, a bump, the sleepy screen), `game-roaster`,
   `/code-review`, fix until they agree; `bun run check`; the person plays; commit; `/security-review`.

You will see: grumpy Humbugs waddling in from every side, the screen shaking red when one bumps the
Wichtel, his cocoa mugs emptying, and a soft "Too sleepy..." screen when the last one is gone.

## Changed while building, after review and the person's feedback

- No full-screen red flash: the Wichtel himself flashes; a bump also shoves him back with a 70 ms
  hit-stop and a squash. The last bump lays him down with floating z's before the sleepy screen.
- A costly bump clears Humbugs within 24 px to 52 px out; while safe, Humbugs overlap him and
  nothing happens (the Vampire Survivors rule, the person's choice).
- Humbugs come in 36 looks (fur, face, accessory) and cast shadows; the HUD sits on a plate.
