# Silent Night

You play a Wichtel, a small Finnish house gnome, who walks the snowy Lapland nights while a horde of
grumpy Humbugs and marching nutcrackers closes in. Your gifts throw themselves (cookies, glitter,
candy canes) and pacify every grump they reach, until the night's deliveries are done, its boss
smiles again and an elf is freed from the Humbug King's snow globe on the way to rescuing Santa.

Built by Michael, with a coding agent working the quests in a loop. Input: both (keyboard and touch).
Works with a coding agent: every day.

## Reference games

- [Vampire Survivors](https://jboger.substack.com/p/the-secret-sauce-of-vampire-survivors): steal
  a capped loadout of a few gifts, each deepened over tiers, a reward every 20 to 30 seconds, and
  many small permanent bonuses between runs.
- [Vampire Survivors, Banish](https://gmdq.substack.com/p/vampire-survivors-banish-mechanic): steal
  three choices per level-up and a limited tool that removes an unwanted choice from the pool.
- [Leaf by Leaf](https://raptorspank.itch.io/leaf-by-leaf): steal a survivors loop without killing,
  where what you collect is the upgrade currency.
- [Gift Guardian](https://nerdy-teachers.itch.io/gift-guardian): steal grumps that drop cookies you
  level up with, and every gift upgrading along three levers: count, power, cooldown or radius.
- [Hades](https://saschb2b.github.io/game-mechanics/games/hades/meta-progression): steal a hub where
  a failed run still moves the story and the upgrades forward, and unlocks that add variety rather
  than raw numbers.
- [Screen shake](https://dev.to/selfish_dev/the-art-of-screen-shake-33bi): steal shake scaled to the
  size of the moment, and an off switch.

## Core loop

Inner loop, one night of about five minutes:

1. Walk; gifts fire on their own at the nearest grump.
2. A grump whose grump bar empties is pacified: it hugs, sparkles and drops a gingerbread crumb.
3. Crumbs fill the joy bar; a full bar pauses for a pick of three upgrades.
4. Chimneys light up around the map; standing in one for two seconds delivers a gift. Four
   deliveries call the night's boss; pacifying it wins the night.
5. Bumps cost cocoa. Empty cocoa: the Wichtel falls asleep in the snow and an elf carries him home.

Outer loop, between nights, in the Wichtel's hut:

1. The night's crumbs are kept, won or asleep.
2. Spend them on small permanent upgrades.
3. Each won night frees one elf, who moves into the hut, adds a gift to the pool and tells a piece
   of the story. Nine nights lead to the Humbug King and Santa.

## Controls

- Arrow keys or WASD: walk. Touch: a floating stick where the thumb lands.
- Gifts fire on their own. Level-up picks: left and right plus Enter or Space, or a tap on the card.
- The hut: an arrow or a tap chooses a card and says what it does; Enter or the Buy button buys it; the Start button
  starts the night.
- German or English: L or a tap on the switch in the menu.
- Escape on any screen, or a tap on the night's pause icon: the menu, which pauses the game and, in a night, offers the way home. Menu: arrows plus Enter or Space, or a tap.

## Art direction

Cute and gentle; nobody is hurt. Grumps never die: they change from grey-green frowns to pink smiles
and waddle off. Palette: night blue `#0b1118`, snow white `#eef4f8`, fir green `#2f6b3a`, candle
yellow `#fde68a`, present red `#c8423b`, glitter pink `#f472b6`, Humbug grey-green `#6b7f6a`. Moonlit snow
is a night-blue ramp: `#3d5070`, `#4a5f80`, `#6d84a8`, `#8ea3c4`, with snow-white sparkles.

Art grid 480x270 (scaled by whole numbers, x4 to 1920x1080), 16 px tiles, 16 px characters. Every
picture is pixel art painted by Claude in code (`paint/`), saved as lossless sheets; nothing is
taken from reference games. Juice everywhere: shake scaled to the moment (off switch), hit flashes, squash and stretch,
hit-stop on the boss, glitter and crumb particles from pooled emitters. The music is
its own score with Christmas carols varied in it, played live by a small orchestra of CC0 samples (`CREDITS.md`), each place with
its own band; the effects are struck on the same instruments, or made in code.

The Wichtel is a Finnish tonttu from the folk tales: a tall red pointed cap that hides the eyes, a
grey wool tunic, a bushy white beard, felt boots. Humbugs are original: round fuzzy grumps with heavy
eyebrows. The nutcrackers are wooden toy soldiers marching in rows. No character from any book or
film.

## Not in v1

- Nights 2 to 5 and the Humbug King finale (later quests below).
- Gift evolutions, Banish, an opt-in difficulty for more crumbs.
- Settings beyond mute and shake, online leaderboards.

## Quests

Every quest leaves the whole game playable, and ends with its tests, the check and a commit.

### Layer 1: one night plays

- [x] 1. The Wichtel walks through an endless snowy forest that the camera follows, with arrow keys,
      WASD or a floating touch stick, replacing the square in `main.ts`. Rules: a floating stick
      where the thumb lands on the left half
      ([Joystick](https://phaser.io/news/2025/12/i-built-the-best-virtual-joystick-for-phaserjs)).
      Done when: a test presses right and reads the Wichtel's x grow through `window.game`, and a
      screenshot shows the Wichtel on snow. Habit: Plan mode. The
      written plan held the code, but three graders and the person reshaped the look: plan the mechanics, expect the art to move.
- [x] 2. Humbugs waddle in from off screen towards the Wichtel, from a pool; a bump costs cocoa, with
      a moment of safety, a shake and a red flash; empty cocoa shows the sleepy screen. Done when: a
      test stands still and reads cocoa fall and the sleepy state. Habit: Test first. Each rule's
      failing test caught a real slip (a test reading the wrong slot, a held key skipping the sleepy screen), and one test
      had to be re-broken on purpose to prove it still guarded its rule.
- [x] 3. Cookies throw themselves at the nearest grump; a hit lowers its grump bar, and an empty bar
      turns it pink and smiling and drops a crumb; crumbs fly to the Wichtel nearby. Done when: a
      test reads `pacified` and `crumbs` rise. Habit: Context hygiene. A fresh conversation rebuilt
      the whole quest from `GAME.md` and `CLAUDE.md` alone, and the roaster's blind play caught what
      the rules tests could not: the night is over in under a minute.
- [x] 4. A full joy bar pauses the night for three upgrade cards: cookie count, power, cooldown, and
      two new gifts (a glitter aura, a candy-cane boomerang); at most four gifts. Done when: a unit
      test proves every offer is legal, and a test levels up, picks a card and reads its effect.
      Habit: Git save points. Committing the rules before the cards gave the UI work a green base to
      fall back on, and two of the rule tests passed against broken code until each was made to fail first.
- [x] 5. The night clock and the waves: a spawn table by the minute, nutcrackers marching in rows from
      minute two, the horde capped by the pool. Done when: a unit test reads the spawn table, and a
      test fast-forwards the clock and reads the wave change. Habit: Grill me. Settling "how do
      nutcrackers move" before planning gave the quest its point, and the final review still found the
      one rule (how often rows come) that no test pinned.
- [x] 6. Balance sim: a seeded, headless simulation of a night at high speed in Vitest. A bot that
      stands still falls asleep before minute three; a bot that dodges (the person's pick over a circle,
      which sleeps sooner than standing still) and takes the first offer reaches minute five. Done when:
      both asserts pass, and a test that breaks the spawn table makes them fail. Habit: Autopilot. The
      bots showed what hand play hid: the dodger loses no cocoa even against a 10-a-second horde.
- [x] 7. Deliveries: chimneys light up one at a time; standing in one for two seconds delivers, the
      HUD counts 0/4, an arrow points to the lit chimney. Done when: a test walks to the chimney
      and reads `delivered` rise, and the balance sim's delivering bot loses cocoa on most seeds (the
      person's call: standing in chimneys, not faster grumps, is what makes moving cost). Habit: The agent checks its own work. Every test
      passed while the screenshots showed a hut hidden behind the Wichtel, an arrow lost beside the
      clock and a hold bar on the roof, and a control shot settled a guessed cause before any fix.
- [x] 7b. Gifts to deliver (the person's idea after quest 7): when a hut lights, a crashed sleigh
      lights too, on the far side of the Wichtel from the hut; walking into it picks up its gift,
      which he carries on his back, and only a carried gift can be delivered. The arrow points to the
      sleigh until he carries the gift, then to the hut. A delivery bursts a shower of crumbs around
      the hut, their number set from the balance sim. Done when: a test picks up the gift, delivers
      it and reads `crumbs` rise, and the sim's delivering bot fetches first and still loses cocoa on
      most nights while the dodging bot stays awake. Habit: Subagents. A subagent drew the sprites
      while the rules took shape, but its own report had checked them only as text; the screenshots
      caught the gift hidden behind his cap, and four parallel reviewers found a rule copied into five places.
- [x] 8. The boss: four deliveries wake the Grumpy General, a giant nutcracker with a fixed,
      learnable pattern (telegraph, charge, open) and a grump bar; pacifying him wins the night.
      Rules: cool-downs between attacks that leave the boss open, each attack signalled the same way
      all fight
      ([Bosses](https://www.gamedeveloper.com/design/the-evolution-of-boss-designs-in-video-games)).
      Done when: a test reads his `state` go telegraph, charge, open, and the won state. Habit: Small
      diffs. Giving the boss a slot in the existing horde let every gift reach him without new
      targeting code, and reading the whole diff found what passing tests never flag: a copied end
      screen and sprite, and a balance sim that hung once a night could be won.

### Layer 2: shared

- [x] 9. Share it: the game runs from `dist/` on GitHub Pages. Done when: the published URL plays a
      night. Habit: Ship it. Every push already deployed, so shipping was proof, not a step: the
      advisory scan was clean and a headless run of the live URL calmed a Humbug with no console
      errors, a check a green deploy badge never makes.

### Layer 3: the hut

- [x] 10. The hut: after every night, won or asleep, the hut shows the crumbs kept; a door starts the
      next night. Crumbs save in `localStorage`, read in `try`/`catch` with a fresh start as the
      fallback ([MDNStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)).
      Done when: a test falls asleep, reloads and reads the crumbs back. Habit: CLAUDE.md as memory.
      Writing the save format and the screen order down caught two notes the hut had already made
      false, and the roaster found what no test could: a reload that opened on a bare night hid the save.
- [x] 11. Four hut upgrades in small steps (warmer cocoa, magnet mittens, quick boots, a fourth card).
      Done when: a test buys one, starts a night and reads the effect. Habit: Hooks. A prettier hook
      on every edit kept the agent's own files formatted, yet the gate still failed on a file changed
      through a shell script: a hook guards only the path it is wired to, so the gate stays the judge.
- [x] 12. The story: a short intro (the Humbug King traps Santa's joy in a snow globe), and the first
      won night frees Elf Aino, who moves into the hut, adds the snowball-hug gift to the pool and
      tells two lines; from quest 7's roast, the first lit hut says once what the ring is for. Done
      when: a test wins a night and reads Aino in the hut and the gift in the pool. Habit: A skill of
      your own. Writing `free-an-elf` before the code fixed where an elf's parts live, and building
      Aino by it corrected the draft three times: her spot belonged in her row, the screen disproved
      its line limit, and a gift test that held the crowd still missed a snowball landing where the
      grumps had been.

### Layer 4: juice

- [x] 13. Sound: a code sound for every event (throw, pacify, crumb, level-up, bump, deliver, boss,
      win, sleep) and a mute toggle that survives a reload; copy `sfx` and `muted` from
      `examples/present/systems/sound.ts`. Done when: a test reads each event's sound counter rise.
      Habit: Measure first. Probing 200 grumps with sound on and cut showed no frame cost, so no cap
      went in; what the numbers could not hear, the reviews did: M also left the sleepy screen, and a
      crumb shower rattled.
- [x] 14. Music: a waltz and a march of the game's own, with Christmas carols varied in them, played on
      CC0 samples through `smplr`. It follows play: a crowd, lost cocoa or a carried gift builds it up,
      a delivery releases it, the last delivery adds a layer and the General has his march. Done when:
      a test reads the music layer change. From quest 13's roast: sounds for the General's telegraph
      and charge, the gift, a hut lighting and the menus; a speaker icon in the night's HUD.
      Habit: Test first. The first music test read only the mood and passed while most instruments
      were silent; counting the notes each one starts caught it.
- [x] 15. Visual juice, first part: glitter bursts when a grump is pacified, a card is taken, a gift is
      delivered and the General smiles, squash on a turn, hit-stop on a boss hit, shake with an off
      switch, falling snow. Measure first: copy `tests/perf.spec.ts` for this page and keep 200 grumps
      within 16.7 ms. Done when: screenshots show each effect and the probe passes. Habit: Measure
      first. The probe showed the effects cost nothing (5.2 to 5.7 ms a frame before, 5.3 to 5.7 ms
      after), and measuring the shake showed what watching missed: it threw the HUD off the screen, and
      a Humbug's bump shook harder than the General.
- [x] 15b. Juice in the night: from quest 4's roast, the joy bar flashes on a level-up and the taken
      card's icon pops onto him, a red-and-white trail behind the candy cane, and crumbs shaped unlike
      snow and aura glints. From quest 5's: nutcrackers seen from the side so a row marching sideways
      does not slide, and a row that keeps its line after a bump. From quest 7's: a present arcing into
      the chimney on delivery, a glow on the snow round a lit hut, and no hut lit inside a thicket of
      firs. From quest 7b's: the delivery's crumbs arc out of the chimney with a flash, no prop drawn
      over a lit sleigh, and a plate behind the clock so a Humbug under it does not blur the digits,
      and one behind the General's name and bar (quest 15's roast). From quest 12's: a bigger
      snowball with a shadow on the snow, a burst of snow particles with a white flash on each grump it
      hugs, and the first-night line kept inside the view while its sleigh or hut is off screen. Done
      when: screenshots show each effect and the probe passes. Habit: Git save points. Each group of
      effects got its own commit, so when the review found the row rule wrong, only that part was redone.
- [x] 15c. Juice for the General and the win: from quest 15b's roast, the trees step aside for the General,
      whose telegraph's "!" gets lost between firs. From quest 8's, the camera eases to the pacified
      General and a flash lands the win, a "The Grumpy General wakes!" shout and the edge arrow on him
      while he is off screen, a charge hit that shakes harder than a Humbug's and a leaning charge frame
      with snow puffs. From quest 10's: the crumbs still lying in the snow at a win swept to him and
      counted. From quest 12's: the calmed General drops a snow globe that pops and Aino hops out before
      the win card. From quest 21's roast: tougher grumps that look it, so a later Humbug reads as
      grumpier and not as weaker cookies, a snowball that does not turn a whole crowd white, the
      General's name and bar clear of the grumps walking in, and a sleepy screen that says how
      grumpy he still was. Done when: screenshots show each effect and the probe passes. Habit: The agent checks its own work.
      Every test was green while the screenshots showed a Wichtel stuck half-transparent through the win and faces lost under a tint,
      and the roaster's played night caught what staged shots could not: the General telegraphing behind his own name.
- [x] 15d. Juice in the hut: from quest 10's roast, "+N tonight" above the total, which counts up, a door
      that glows in candle yellow with the Wichtel stepping through it, and a fade between the end
      screens and the hut. From quest 11's: a buy pops its card, flashes candle yellow and sends crumbs
      from the counter, a refused buy shakes its card, and the night after a buy shows the owned perks
      once (a pull ring for the magnet). From quest 12's: a speech bubble with a tail over the freed elf
      and "Aino moved in!" on the first visit, whole on a phone, where the left edge cuts her lines today
      (quest 15's roast). Done when: screenshots show each effect.

### Layer 5: the road to Santa

- [x] 16. Night 2, the village: a night map picked in the hut, Humbug carolers who slow you with
      grumpy songs, Elf Eetu freed. Done when: a test wins night 2 and reads Eetu in the hut.
- [x] 17. Night 3, the frozen lake: slippery ice, snowball-throwing grumps. Done when: a test reads
      the slide on ice.
- [x] 18. Night 4, the toy factory: conveyor belts, wind-up nutcracker squads. Done when: a test
      reads a belt carry the Wichtel.
- [x] 19. Night 5, the ice castle: the Humbug King, a three-phase pacify fight, Santa freed and the
      ending. Done when: a test wins night 5 and reads the ending.
- [ ] 21. Harder nights (the person's play after quest 8: way too easy overall). Make the balance sim
      the judge first: a skilled bot that dodges, delivers and fights the General must lose cocoa on
      most nights and sometimes fall asleep, and the General's fight must take 20 to 40 s with the
      upgrades a real night has (quest 8's roast); then retune the waves, the General and the gifts
      against it. Built on 2026-12-04; a busy first two minutes and a hut 3.5x as dear followed on
      2026-12-19, from the person's play. Done when: the sim's new asserts pass and the person calls a night a challenge.
- [x] 22. From the third blind review and the person's wish for more character: a gentler first night,
      the title's King in the game, a fuller last picture, phone cards and a phone map that fill the
      screen, nights 3 to 5 each a little harder, five kinds of grump party, a waving child and a
      cat to pet. Done when: their tests pass and screenshots show each.
- [x] 23. Cuteness, looks only: baby animals, a fox and snowmen that greet, hugs from calmed grumps,
      yawning and teddy-hugging grumps, a snow angel after a nap, elves and moved-in grumps to tickle in
      the hut, a scarf, earmuffs or antlers for the Wichtel, a title that answers a tap; and a delivery
      ring almost as wide as the house's light. Done when: their tests pass and screenshots show each.
- [x] 24. Rhythm and ease, from watching children play: grumps come in tides with breathers between, night 1
      is gentle and the others a bit easier. Done when: a test reads the tides and the balance tests pass.
- [x] 25. A last round of fun: a cosy mode in which cocoa wakes him once a night, a sled ride that bowls grumps over,
      a snowball that knocks a snowman's hat off, the best time of each night on the map, bigger cards on a phone
      held sideways and an easier lake. Done when: their tests pass, screenshots show each and
      the balance tests pass.
- [x] 26. The reindeer comes to the Wichtel, then charges at the thickest of the crowd, and one sees it. Done when:
      its tests pass, screenshots show it and it stays within the other gifts' range.
- [x] 27. Repainted, a sixth night and livelier waves: every picture painted anew in one hand, the Christmas bakery with
      its Grumpy Baker, gingerbread men and Pipari, cracking ice on the lake, packs and themed tides instead of tougher
      grumps, Tiddlers, Sleepyheads and Drummers, a toy train, geese, a jack-in-the-box and a smoking man. Done when: their
      tests pass, screenshots show each, and in the balance tests a clumsy player wins some of every night.
- [x] 28. The enchanted forest as night 3: firs that only pretend to be trees, the Grumpy Fir with his roots and cones,
      an owl for the hut, music of its own, and a night map that scrolls. Done when: their tests pass, screenshots
      show each, a clumsy player wins some of its nights in the balance tests, and it is published.
- [x] 29. The Christmas market as night 5: booths along cobbled aisles, toffee apples that roll and come back, the Grumpy
      Carousel and its wooden horses, one of them for the hut, music of its own, and the enchanted forest with sharper
      moss and more trees. Done when: their tests pass, screenshots show each, a clumsy player wins some of its nights in
      the balance tests, and it is published.
- [x] 30. The snowy mountain as night 7: ski tracks past chalets and a cable car, hares that roll a snowball at him,
      skiers in rows, the Grumpy Yeti and his avalanche, a baby yeti for the hut, music of its own. Done when: their
      tests pass, screenshots show each, a clumsy player wins some of its nights in the balance tests, and it is
      published.
- [x] 31. For the children, looks only: their own snowman, dressed in the hut with sixteen parts that lie hidden in the
      nights' snow, the shape of the cookie the Wichtel throws, a music box with the carols of the nights won, and a
      little scene in the background of every place. Done when: their tests pass, screenshots show each, and the
      balance is what it was. The last new things: from here on only fixes, balance, review and the video.
- [x] 32. A child's wish: a sled on the way to every sleigh but the first, with a longer ride, and three more toys like it
      on the way to the huts: a cocoa that makes the Wichtel a giant, a snowball that picks up grumps, a present to jump
      off. Done when: their tests pass, screenshots show each, the balance holds, and it is published. Closed again after.
- [x] 33. The freed elves keep up with the Wichtel however fast he goes, and play along, looks only: on the sled, with
      the three toys, each with a habit of her own while he stands, and with him in a lost mug, a delivery, a boss and
      a win. Done when: their tests pass, screenshots show each, and it is published. Closed again after.
- [x] 34. Three saved games, so a new one never costs a child the old one: the save so far is Game 1, each card shows its
      latest night and difficulty, and only a grown-up's long hold and a typed word empty one. Done when: their tests
      pass, screenshots show the cards on every screen size, and it is published.
- [x] 20. (bonus) Gift evolutions, Banish and the opt-in Frost difficulty.
