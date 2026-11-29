# Silent Night

You play a Wichtel, a small Christmas house gnome with a pointed red hat, on Christmas Eve: fly the sleigh past the chimneys, slip three presents under
the tree without waking grandpa, then win over the grumpy Nutcracker who wakes in the last present,
all before the clock strikes midnight.

Built by Michael on 5 evenings. Input: both (keyboard and touch). Works with a coding agent: every day.

## Reference games

- [Brotato](https://mssv.net/2023/08/29/brotato/): steal move-only play with automatic attacks, so
  every new thing changes where you should stand.
- [Deus Ex](<https://en.wikipedia.org/wiki/Deus_Ex_(video_game)>): steal "problems, not puzzles" and
  "no forced failure": a mistake costs time, never the run.
- [Gothic, daily routines](https://ataulien.github.io/Inside-Gothic/DailyRoutine): steal timed NPC
  schedules that resume after an interruption.
- [Ho-Ho-Home Invasion](https://whitepotstudios.itch.io/hohohomeinvasion): steal one readable
  window per sleeper, and getting caught costing time instead of a restart.
- [A Small Christmas Walk](https://squishbyte-dev.itch.io/a-small-christmas-walk): steal the last
  find lighting up the night.
- [Snow & Santa](https://jochl1.itch.io/snow-and-santa): steal collecting every gift as the goal of
  a stage.

## Core loop

One midnight clock runs across the whole night; every mistake costs seconds.

1. Sky: steer the sleigh up and down past chimneys, clouds and geese until the house (about 45 s).
2. House: carry three presents to the tree while grandpa's vision cone sweeps the living room.
3. Arena: the last present opens and the Nutcracker wakes with his toy soldiers; move while cookies
   throw themselves, dodge his attacks, empty his health bar.
4. Win: the Nutcracker is won over before midnight. Lose: the clock strikes twelve first.

## Controls

- Arrow keys or WASD: steer the sleigh, walk the Wichtel.
- Touch: a floating stick where the thumb lands. No other buttons.
- Presents drop on their own when the Wichtel stands at the tree; cookies throw on their own.
- Any key or tap: skip the story intro.

## Art direction

Warm and gentle: deep night blue `#0b1118`, fireplace orange `#f59e0b`, candle yellow `#fde68a`, fir
green `#2f6b3a`, snow white `#eef4f8`, present red `#c8423b`. Canvas 320x180 from `main.ts`, 16 px
tiles, every sprite drawn in code as a grid of characters baked into a texture at boot (`bake` in
`examples/present/design/art.ts`). Juice everywhere: screen shake, hit flashes, snow, sparks and
crumb particles from pooled emitters. Sound and music are code on one `AudioContext`
(`examples/present/systems/sound.ts`); the music adapts to the stage and the clock. Nothing taken
from the reference games.

The Wichtel looks like a Finnish tonttu from the folk tales: a tall red pointed cap that hides the
eyes, a grey wool tunic, a bushy white beard, felt boots. Our own drawing of the folklore figure,
nothing copied from any book's illustrations.

## Not in v1

- Shop or upgrade picks between stages (Brotato).
- More sleepers, a lamp switch that darkens a room.
- A second Nutcracker phase, more toy types.
- Save games beyond the best time, more houses or nights, a title screen, a longer story.

## Quests

The game grows like an onion: every layer leaves a whole, playable night, and the next layer only
wraps around it.

### Layer 1: the night plays

- [x] 1. The Wichtel walks around the living room with the arrow keys, WASD or a floating touch stick,
      replacing the square in `main.ts`. Rules: large, well spaced touch targets
      ([GAGBasic](https://gameaccessibilityguidelines.com/basic/)); a floating stick where the thumb
      lands on the left half ([Joystick](https://phaser.io/news/2025/12/i-built-the-best-virtual-joystick-for-phaserjs)).
      Hook: Phaser pointer events (`pointerdown`, `downX`), not the example's `Touch.add()`, which is
      four fixed buttons. Done when: a test presses right
      and reads the Wichtel's x grow on `window`, and a screenshot shows the Wichtel. Habit: Plan mode. The plan caught that the
      planned hook (`Touch.add()`) was four buttons, not the floating stick the rule asked for.
- [ ] 2. Three rooms with walls, three presents in the sack, and the tree: a present drops when the
      Wichtel stands at the tree, and the HUD counts 0/3 to 3/3. Done when: a test walks the Wichtel to the
      tree three times and reads `placed === 3` and the house stage done.
- [ ] 3. Grandpa naps in the armchair with a vision cone that sweeps on a timer and stays inside the
      living room; the midnight clock counts down in the HUD. Being seen costs 20 s with a screen
      shake and a red flash; midnight shows the lose screen. Done when: a test parks the Wichtel in the
      cone and reads the clock drop by 20 s, and a test runs the clock out and reads the lost state.
- [ ] 4. The arena: the last present swirls the screen into a room where toy soldiers march in from
      the edges; the Wichtel only moves, cookies throw themselves at the nearest soldier, a hit soldier
      bursts into crumbs. Soldiers and cookies come from pools (`Group` with `maxSize`). A bump costs
      10 s; surviving 30 s shows the win screen. Done when: a test survives the arena and reads the
      won state, and a test reads the clock drop on a bump.
- [ ] 5. The sky: the sleigh flies to the right by itself, the player steers up and down past
      chimneys, clouds and geese; one speed variable raised in steps and capped, every gap passable at
      the current speed, obstacles from a pool. A crash costs 10 s with a shake; after 45 s the
      sleigh lands at the house. The night now plays sky, house, arena. Done when: an autopilot test
      plays the whole night start to win.

### Layer 2: shared

- [ ] 6. Share it: the game runs from `dist/` on GitHub Pages. Done when: the published URL plays the
      night once.

### Layer 3: the Nutcracker

- [ ] 7. The Nutcracker wakes from the last present, walks and telegraphs, and charges; a cool-down
      after the charge leaves him open. Rules: a fixed, learnable pattern with cool-downs between
      attacks that leave the boss open, each attack signalled the same way all fight
      ([Bosses](https://www.gamedeveloper.com/design/the-evolution-of-boss-designs-in-video-games)).
      Expose `state` and `hp` on `window`. Done when: a test reads `state` go telegraph, charge,
      open in order.
- [ ] 8. A second attack (a volley of walnuts) and a health bar; cookies that hit him lower `hp`, and
      `hp` 0 replaces the 30 s timer as the win, the screen showing the time left. Done when: a test
      empties `hp` and reads the won state with the clock above zero.

### Layer 4: story and juice

- [ ] 9. The story intro: three short screens of text and code-drawn pictures (the Wichtel, the sleigh,
      the clock at a quarter to midnight), skipped with any key or tap. Done when: a screenshot
      shows the first screen and a test reads the sky stage start after a key press.
- [ ] 10. Sound feedback: a code-synthesised sound for every event (present dropped, seen, crash,
      cookie hit, boss hit, win, lose) and a mute toggle that survives a reload. Hook: copy `sfx`
      and the `muted` pattern from `examples/present/systems/sound.ts`. Done when: a test reads each
      event's sound counter rise and mute read back after a reload.
- [ ] 11. Adaptive music: one tune per stage from code notes, with a layer added and the tempo raised
      as midnight nears and when the Nutcracker is low on `hp`. Rules: take time from
      `AudioContext.currentTime`, never from frame times or timers
      ([AudioClock](https://web.dev/articles/audio-scheduling)). Done when: a test reads the music's
      stage and layer on `window` change with the stage and the clock.
- [ ] 12. Visual juice: hit-stop on a boss hit, snow falling in the sky, sparks on a present drop,
      the Wichtel squashing on a turn, the tree's lights glowing; every particle from a pooled emitter.
      Measure first: copy `tests/perf.spec.ts` for this page. Done when: screenshots show each
      effect and the frame-time probe stays within 16.7 ms.

### Layer 5: replay

- [ ] 13. Time trial: the time left at the win is the score, and the best is saved. Rules: storage
      can be blocked, so read it in `try`/`catch` with a fresh start as the fallback
      ([MDNStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)); copy
      the `muted` pattern in `examples/present/systems/sound.ts`. Done when: a test wins, reloads
      and reads the best time back.
- [ ] 14. Grandpa's routine: at 23:30 he wakes for a trip to the fridge and back, then naps again;
      seeing the Wichtel interrupts him and he resumes. Rules: timed schedule entries that resume
      after an interruption
      ([Gothic](https://ataulien.github.io/Inside-Gothic/DailyRoutine)). Done when: a test jumps
      the clock to 23:30 and reads grandpa's state go fridge, then nap.
- [ ] 15. A second way in: the chimney drops the Wichtel in the living room, the front door in the
      hallway; the sky's landing spot picks which. Rules: areas with multiple entrance and exit
      points ([Deus Ex](<https://en.wikipedia.org/wiki/Deus_Ex_(video_game)>)). Done when: a test
      lands both ways and reads the Wichtel's start room.

### Layer 6: when we are faster (bonus)

- [ ] 16. (bonus) A second Nutcracker phase. Done when: a test reads `phase === 2` below half `hp`.
- [ ] 17. (bonus) A pick of one of three upgrades between stages, each changing how you move.
      Done when: a test picks an upgrade and reads its effect.
- [ ] 18. (bonus) A second sleeper and a lamp switch that shortens the cones in a dark room. Done
      when: a test switches the lamp and reads the cone length drop.
