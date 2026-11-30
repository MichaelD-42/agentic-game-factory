# Silent Night quest 5: night clock, spawn table, marching nutcrackers

## Intent

A five-minute night whose pressure has a shape, not just a slope (GAME.md core loop). Today's linear
spawn ramp is the person's stopgap; with level-up gifts it lets a Wichtel who stands still outlive
15 minutes in 6 of 10 runs, and walking a square cost no cocoa in 90 s. Nutcrackers marching in rows
give the first reason to move: a row walks a straight line through where he stands.

## Goals

- A night clock on the HUD, counting up as `m:ss`.
- A spawn table by the minute replaces the ramp: per minute, the gap between Humbugs and how often a
  nutcracker row marches and how long it is. After the last row the table holds.
- Nutcrackers from minute 2: a row of soldiers enters from just off one screen edge and marches
  straight across, aimed to pass near the Wichtel, ignoring him otherwise.
- Humbugs and nutcrackers share the 200-slot pool: the horde is capped by it.

## Non-goals

- No end of the night at 5:00 (deliveries and the boss end it, quests 7 and 8); the clock runs on.
- The balance sim's asserts (quest 6). Quest 5 tunes the table with a throwaway probe only.

## Anti-goals

- A row that cannot be dodged: a row is shorter than the view's short side and marches slower than
  the Wichtel walks.
- Anything hurt: a calmed nutcracker smiles and walks off like a Humbug; no "kill" in text or names.

## Approaches

1. One pool, two kinds (picked by the person). The Horde gets a kind per slot and a fixed marching
   direction; cookies, aura, cane, bumps and drawing already loop over every slot.
2. A separate nutcracker pool: every gift's targeting, the bump check and the drawing would need a
   second loop, and two pools would cap separately.
3. Scripted wave events at fixed seconds: does not read as "a spawn table by the minute" and is harder
   to tune in quest 6's sim. Dropped.

## Design (builder's calls marked)

- Horde: a `kind` per slot (Humbug, nutcracker) and a march velocity per slot. A grumpy nutcracker
  walks its velocity and does not chase, push back to the ring or crowd-steer towards him; it leaves
  the pool once it is farther than twice the ring from the Wichtel. Calm nutcrackers walk off as calm
  Humbugs do. Bumps, gifts and crumbs treat both kinds alike.
- Nutcracker numbers (builder's call, tuned by the probe): 6 grump points (3 plain cookies), 30 px/s,
  soldiers 14 px apart side by side, the row's middle aimed within ±40 px of the Wichtel.
- Table (builder's starting values, tuned by the probe), one row per minute from 0:
  Humbug gap 2.5, 2.0, 1.6, 1.3, 1.1, 0.9 s; a nutcracker row every –, –, 20, 15, 12, 10 s of 5, 5, 5,
  6, 7, 8 soldiers. `night.wave` is the current row's index.
- Probe target (builder's call): a bot that stands still and takes the first card falls asleep before
  minute 3 on most seeds; a full row never spawns into a full pool half-made without saying so (a row
  that does not fit spawns what fits).
- HUD: the clock top centre, 8 px font in candle yellow, text rewritten only when the second changes.
- Art: a nutcracker sprite, 16 px tall, original: a tall black hat, red coat, white trousers, a big
  square jaw; two marching frames and a calm smiling pair, drawn in code like the Humbugs.

## Tests

- Unit: the table row for a clock time (minute 0, minute 2, past the last row); a row spawns at the
  table's interval with its length; a grumpy nutcracker walks a straight line and ignores the Wichtel;
  a nutcracker off past twice the ring frees its slot; both kinds share the pool cap.
- Playwright: fast-forward `night.clock` to minute 2 and read `night.wave` change and nutcrackers
  appear in the horde.

## Left to the builder

File split, sprite pixels, the probe's script (deleted after), how a row picks its edge.
