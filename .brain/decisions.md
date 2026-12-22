# Decisions

<!-- Append `## YYYY-MM-DD: choice`, then one paragraph of at most ~80 words: why, then `Lost:`. A decision that replaces another deletes it and says `Replaces: <old heading>`; git history keeps the old one. -->

## 2026-12-20: Silent Night gets juice and festive fun, no new modes

The person turned down an Advent calendar of goals, an endless night and playing as an elf: the game is seasonal fun for the agentic-game-factory challenge, not a product. Juice, festive props and idle animations go in instead. Lost: reasons to replay a won night beyond crumbs.

## 2026-12-20: Silent Night's freed elves come along and help, they do not fight

The person chose that every freed elf follows the Wichtel at night, each with a help of their own, over picking one on the night map and over elves who throw their gifts, which the level-up cards already do; and that the nights stay as hard as before. Aino brings a crumb every 10 s at most, Eetu holds a crowd every 25 s, Lumi takes a bump every 110 s, Tähti brings a mug every 160 s; at the first guess of 20, 45 and 90 s, and Aino without a rest, a skilled bot slept on 5 of 80 of nights 4 and 5. Lost: easier later nights as the reward for a rescue.

## 2026-11-29: Superpowers owns planning and execution

The person stepped back to rediscuss the game idea and moved planning and execution to superpowers. Confirmed on 2026-12-20, and `CLAUDE.md` says so. Lost: the repo's own `quest` skill, except where the plugin is missing.

## 2026-11-29: Detail, test, grade, then show each quest

So the person can give feedback on each quest: write its task details only just before starting it, test it when finished, and show it on the dev server once all grader and feedback agents agree. Lost: detailing all quests up front; `/loop /quest` running on without a feedback stop.

## 2026-11-29: Work stays in the fork

Only the person works on this. Push to their fork (`origin`) anytime without asking; never push anything to the source repo. Lost: pull requests to the source repo; asking before each push.

## 2026-11-29: Grow the game in MVP layers

Build the smallest playable version first and add layers around it, extending when work goes faster than planned. Lost: committing to the full scope up front.

## 2026-11-29: Browser tests use the GPU

With CPU software rendering in 14 parallel browsers, the example's tests timed out on a machine well able to run a 2D pixel game. The person chose GPU rendering for the tests. Lost: capping Playwright workers.

## 2026-11-30: Chimney deliveries, not faster grumps, make moving cost in Silent Night

The balance sim showed a dodging bot loses no cocoa in 5 minutes, because Humbugs walk 40 px/s against the Wichtel's 90. The person chose to keep the speeds and let quest 7's two-second chimney stands bring the danger, checked by a
delivering bot in the sim. Lost: until quest 7 ships, a player who keeps moving cannot lose.

## 2026-12-22: Silent Night's music is a live orchestra on 163 CC0 samples, played by our own code

Replaces: Silent Night's music plays CC0 samples through smplr. The person asked for sound that matches the new artwork, heard night 1 and the General old against new, and approved it for every night and effect, with more variation and without `smplr`. The samples (2.9 MB) come from VSCO 2 CE and VCSL. Lost: tracks rendered beforehand, richer but 10 to 25 MB and slower to react; the 18 samples (315 KB) with a better mix, still a music box; a library's upkeep, now ours: loading, scheduling and layers.

## 2026-12-06: Every Silent Night night has its own boss

Nights 2 to 4 each end on a boss of their own (the Choirmaster, the Frost Grump, the Clockwork Colonel), built on the General's move, telegraph, attack and open cycle, for variety from night to night. Lost: smaller items with the General closing every night, and the Humbug King as the only new boss.

## 2026-12-07: Silent Night's save remembers which elves the hut has welcomed

"Aino moved in!" shows on the first hut visit only, and the queue item's tests reach the hut through Continue, so the won screen cannot carry the news: the save gains `met`, the elves welcomed, read as 0 when missing and reset by New game with the rest of the save. A separate localStorage switch would survive New game. Lost: the save staying `{ crumbs, perks, nights }`; an old save with a freed elf greets her once more.

## 2026-12-07: Silent Night's night map is its own scene, and the night knows which night it plays

The hut's door opens a `map` scene, which starts the night with `{ bought, played }`; a start without `played` (the story) plays the next unwon night. A win adds to `nights` and frees an elf only when `played` equals `nights` won, so `nights` stays a count and the save needs no migration. `BUILT` in `home/nights.ts` locks every night a quest has not built yet. Lost: Enter from the hut starting a night with one key; it now takes two.

## 2026-12-08: Silent Night's village sends caroler groups where the woods march nutcracker rows

The spec gives each night one new grump kind; groups of three carolers on night 1's row timer, rather than on top of the rows, keep night 2 to one new threat, and at most two groups sing at once, since more ringed the Wichtel in song (sim). Their boss, the Choirmaster, subclasses the General and changes only pace, reach and attack. Lost: nutcracker rows in the village.

## 2026-12-08: Eetu's jingle bells ring 8 px wider a tier than the spec's flat 40 px

At a flat 40 px the ring rarely reached grumps a dodging player keeps away, so the card was a trap: taking it whenever offered, the skilled bot slept on 27 of 40 replayed village nights against 17 picking at random. Growing 8 px a tier, as the aura does, brought that to 8 and kept 40 px at tier 1. Lost: the spec's fixed ring size.

## 2026-12-09: Lumi's icicle bends to the nearest grump ahead instead of flying straight

Flying straight the way he walks, an icicle hit about one grump in ten flights, so its card was a trap: taking it whenever offered, the skilled bot slept on 18 of 20 lake nights. Bending to the nearest grump within 90 degrees of his walk brought that to 2 of 20 (11 at 45 degrees), and it still passes through every grump on its line. Lost: the spec's purely straight flight.

## 2026-12-09: The Frost Grump circles the Wichtel instead of walking a lake edge

The lake is an endless wrapped field with no edge to follow, so he approaches on a heading turned 45 degrees from the Wichtel, which spirals him in and reads as skirting round. Snowball grumps come in pairs, at most four about, and a lobbed snowball bumps from no grump (bumper -1). Lost: a boss tied to the lake's shape.

## 2026-12-10: The Frost Grump's outer big snowballs land 24 px either side of the Wichtel

The spec lobs all three at where he stands; night 3 lobs one at him and two 24 px either side across the boss's aim (`BESIDE` in `night/frostgrump.ts`). The build recorded no reason for the spread; the person kept it on 2026-12-10. Lost: the spec's three snowballs on one spot.

## 2026-12-10: The person approved night 3's four departures from the spec

The person kept the bending icicle, the Frost Grump's 45 degree spiral, snowball grumps in pairs with at most four about, and the outer big snowballs landing 24 px either side. Lumi's line "My icicles go straight through!" became "My icicles bend to the grumps!" to match the bend. Lost: the spec's straight icicle line.

## 2026-12-10: Tähti's toy leaves only with a grump within cookie range, and winds down after 2.5 s

The spec says neither, nor a walking speed: it walks 80 px/s. With no grump within cookie range (a dizzy boss first, as a cookie aims) no toy leaves, and the next tries 3 s later; a toy whose grump is calmed walks to the next one near it; after 2.5 s of walking it stops where it stands. The person approved it on 2026-12-12. Lost: toys walking off at nothing, or forever.

## 2026-12-10: A hut never lights with its delivery ring on a conveyor belt

A belt carried the Wichtel out of the ring during the 2 s delivery: nights whose hut landed on a belt were lost 72 % of the time against 30 % (sim). A lit hut steps south, half a ring at a time, until no belt lies under its ring (`offBelts` in `night/night.ts`). The person approved it on 2026-12-10. Lost: huts anywhere on the factory floor.

## 2026-12-10: Lumi and Tähti stand right of the hut, the bubble opens on the newest elf's side, its lines set solid

At her night 3 spot (-64 px) the bubble's plate, whose edge a 390 px phone holds at -58 px, covered 14 of Lumi's 16 px columns. Tähti's spec lines wrap to 8 rows: 85 px at 2 px line spacing, where 78 px lie between the hint and the cards; set solid, 72 px. The person approved it, for every elf, on 2026-12-10. Lost: Lumi's night 3 spot and the bubble's airier lines.

## 2026-12-12: Stryker's sandbox copies each game's assets

A game module that loads an asset could not be mutated: its unit test failed Stryker's initial run with the asset missing. Copying each game's asset files keeps docs/checks.md's claim that any game's files can be mutated true. The person chose it on 2026-12-12. Lost: a smaller sandbox copy.

## 2026-12-12: The lake slide test's stand() checks ice only along the direction of travel

Ice patches are at most 75 px high, so no spot has ice all round at the 100 to 160 px the slide's 88.5 to 91.5 px travel needs. Checking only the stretch the Wichtel walks and slides keeps the 1 s walk. The person chose it on 2026-12-12. Lost: a check that the Wichtel is safe from ice edges in every direction.

## 2026-11-29: A Humbug touching the Wichtel in his safe second overlaps him

The person chose the Vampire Survivors rule over a shove: during the invincible second, Humbugs walk onto the Wichtel and nothing happens to them. The costly bump keeps its shove. Lost: the 52 px push-out that gave the Wichtel an escape window, and a possible crowd clearing on hit.

## 2026-11-30: Nutcrackers march in straight rows and ignore the Wichtel

The person chose marching rows over a chasing column: a row of 5 to 8 sweeps straight across from one screen edge, so the only way to dodge is to step aside or calm a gap. It is the one thing that punishes standing still. Lost: a simpler homing column that adds no new reason to move.

## 2026-12-13: The intro's Humbug King is the kings.ts sprite, striding in, the globe floating above his glove

The intro drew him as a Humbug scaled 3x with a gold crown, while night 5 and the ending draw the 48x64 `king`; he now looks the same throughout. He strides on two globe-less frames, since night 5's march frames carry the globe before beat 3 shows it. The globe stays at 2x, floating, because Aino and the star only fit in that glass. The person chose it on 2026-12-13. Lost: the gold crown.

## 2026-12-13: Evolutions that make more of a thing calm less per thing, so every evolution meets one bar

Snowball fight, Toy parade and Reindeer herd at full points per snowball, toy or reindeer measured 3.00x to 5.33x their gift, and the garland's crumb calmed nothing. The person kept the one 1.5x to 2.5x bar for all nine and tuned per-item points and the garland's pop strength to it instead of widening the bar. Lost: three snowballs that each hit as hard as the hug's one.

## 2026-12-13: The example's win is checked each physics step

`run.arrive()` ran once per drawn frame while the wizard moves in physics steps, and Phaser runs every step a long frame owes, so under load he could pass the finish line by several steps before braking (suspected cause of the autopilot's `gap > 60` flake). Checked on each step, the win fires on the step he crosses, however long the frame. The person chose it on 2026-12-13. Lost: nothing a player sees; a larger `FINISH` or a looser test would only have hidden it.

## 2026-12-13: A Reindeer tier gallops more often, at a flat 36 points

At 36 points a tier, tier 1 already calmed the toughest Humbug, so tiers 2 to 5 only mattered on nutcrackers and bosses. Each tier now shortens the wait between gallops, from 6 s at tier 1, and every gallop takes a flat 36, so tier 1 stays as tuned and a player sees each upgrade as a reindeer more often. The person chose it on 2026-12-13. Lost: a tier-5 Reindeer about half as strong on a single boss as before.

## 2026-12-13: The four Workshop skills without a browser test get one combined spec, not four

Vitest already tests the Christmas star, Reindeer, Lantern and Lucky sock rules, and buying and taking a card run the shop and card code the Baubles and Warm scarf specs cover. One Playwright test seeds all four through the save and reads one effect each, so the shared path is paid for once in a full run. The person chose it on 2026-12-13. Lost: a per-skill browser test that names the failing skill in its title.

## 2026-12-13: The Reindeer's tiers are judged by a per-tier step, not the other gifts' tier-5 median

The still crowd never calms, so it rewards points per hit, and a flat 36 a gallop reaches at most 43.2 grump points a second at tier 5 against the median bar's 117.5 at any wait that keeps one reindeer at a time. Tiers 2 to 5 are judged instead by a 10 % rise per tier over 120 s, with the night-1 sleep tests holding the balance. The person chose it on 2026-12-13. Lost: a bar tying the Reindeer's tier 5 to the other gifts' strength.

## 2026-12-13: Night 2 is retuned to three singing groups and a 170-point Choirmaster

Once the balance bot walked round song rings and let a singing caroler stand, it slept on 9 of 80 nights against the 16 to 40 bar. 180 points with two groups reached 15; three groups at 170 reach 20 of 80, a median 34.9 s fight, gifts first 4 of 20, bells 2 of 20, the bells unchanged. Night 5's castle groups share the cap, where the skilled bot sleeps on 35 of 80 nights (bar 16 to 40). Lost: the two-group cap.

## 2026-12-19: Silent Night's opening gets busy, and later grumps get tougher to pay for it

The first two minutes held about one grump on screen, so the person asked for pace, not only difficulty. More grumps drop more crumbs and cards, which makes whole nights easier; tougher grumps from 2:00 on win that back. Gift-first nights may then be lost as often as ordinary ones, half at most. Lost: dearer cards, which slow the rewards too; looser sleep bars; stronger gifts.

## 2026-12-19: A gift evolves with its partner taken at any tier

The spec asked for both at tier 5: 10 cards of the 13 to 17 a night deals. A simulated skilled player chasing one pair evolved on 0 of 108 nights with the Workshop bought and on 16 of 108 night-5 nights with every perk; at any tier, 6 cards, on 15 and 43. The person chose it. Lost: a pair built up in full; a partner at tier 3, which reached 4 and 37.

## 2026-12-20: The Humbug King's bar takes at least 45 s to empty, and he has 440 grump points

Replaces: The Humbug King has 520 grump points. Evolved builds calmed him in 17 to 26 s, and 33 of 47 wins without perks took under 45 s: the old median counted lost fights as endless. Only a cap held the floor; 440 points keep a skilled player without perks asleep on 39 of 80 nights, under the bar of 40. The person chose it. Lost: evolutions that shorten his fight further; 2.5x points against an evolved player, which punished evolving; more points alone.

## 2026-12-20: Evolutions hold their 1.5x floor round a walking player too

Replaces: The Reindeer herd's first reindeer keeps the full 36 points, the two beside it take 11. The still crowd flattered two: round a walking player Candy whirl aimed 1.2x and the herd 1.4x their gift's points. The whirl now turns 2.2 rad/s, and the herd's two others gallop 40 px out at 18 points; its first keeps 36, so a lone boss loses nothing. Lost: a bar on grumps really calmed, which their supply caps; the 2.5x upper bar for a walking player, which four others pass.

## 2026-12-20: The fork's root page opens Silent Night

The person wanted the list of games gone and kept the game's own title screen. The root page redirects, and the tiles code went with it; `cover.webp` stays, since the source repository's list shows it. Lost: the list of games, with the example and the starter reachable only by address; opening straight in a running night. A merge from the source repository that touches `index.html` or `vite.config.ts` will conflict.

## 2026-12-12: Night 5 varies earlier grumps

The person suggested variations of existing enemies for the ice castle: Ice Humbugs that slide, and Guards that turn on the Wichtel each time their key stops. Each adds one rule to code the earlier nights already tested. Since 2026-12-20 night 5, like every night, also has one enemy of its own. Lost: a castle filled with new kinds only.

## 2026-12-12: The Humbug King is the biggest grump in the game

The person wants the final boss to be unmistakably the largest, so his art is 48x64 px against the other bosses' 28x44, and no later grump outsizes him. Lost: a 36x52 King, only somewhat bigger than the other bosses.

## 2026-12-12: Mutation testing runs sparingly, on changed files only

The person found mutation tests very costly in time: Stryker runs only once the whole suite passes, with `--mutate` on the changed source files, and not for a change to tests alone. Paused altogether since 2026-12-20, until the person lifts it. Lost: a Stryker run in every round.
