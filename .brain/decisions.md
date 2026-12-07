# Decisions

<!-- Append `## YYYY-MM-DD: choice`, then one paragraph of at most ~80 words: why, then `Lost:`. A decision that replaces another deletes it and says `Replaces: <old heading>`; git history keeps the old one. -->

## 2026-11-29: Superpowers owns planning and execution

The person stepped back to rediscuss the game idea and moved planning and execution to superpowers. Lost: the repo's own skills (`game-wizard`, `quest`) for planning and execution.

## 2026-11-29: Detail, test, grade, then show each quest

So the person can give feedback on each quest built with `/quest`: write its task details only just before starting it, test it when finished, and show it on the dev server once all grader and feedback agents agree. Lost: detailing all quests up front; `/loop /quest` running on without a feedback stop.

## 2026-11-29: Work stays in the fork

Only the person works on this. Push to their fork (`origin`) anytime without asking; never push anything to the source repo. Lost: pull requests to the source repo; asking before each push.

## 2026-11-29: Grow the game in MVP layers

Build the smallest playable version first and add layers around it, extending when work goes faster than planned. Lost: committing to the full scope up front.

## 2026-11-29: Browser tests use the GPU

With CPU software rendering in 14 parallel browsers, the example's tests timed out on a machine well able to run a 2D pixel game. The person chose GPU rendering for the tests. Lost: capping Playwright workers.

## 2026-11-30: Chimney deliveries, not faster grumps, make moving cost in Silent Night

The balance sim showed a dodging bot loses no cocoa in 5 minutes, because Humbugs walk 40 px/s against the Wichtel's 90. The person chose to keep the speeds and let quest 7's two-second chimney stands bring the danger, checked by a
delivering bot in the sim. Lost: until quest 7 ships, a player who keeps moving cannot lose.

## 2026-12-03: Silent Night's music plays CC0 samples through smplr

The person asked for original music with CC0 Christmas tunes woven in, played with `smplr`. Its built-in instruments load from another site at runtime, which the project forbids, so 18 CC0 samples (315 KB) ship with the game. Lost: music from code oscillators, as the effects are.

## 2026-12-06: The factory may build a quest whose done-when a test can read

To try the `.brain/queue` loop on real game work, a quest refined into a queue item whose done-when is a test the factory builds and pushes to `main`; the person judges its look from the saved screenshots after the push. Quests built with `/quest` still follow "Detail, test, grade, then show each quest". Lost: seeing a factory-built quest before it is on `main`.

## 2026-12-06: Every Silent Night night has its own boss

Nights 2 to 4 each end on a boss of their own (the Choirmaster, the Frost Grump, the Clockwork Colonel), built on the General's move, telegraph, attack and open cycle, for variety from night to night. Lost: smaller items with the General closing every night, and the Humbug King as the only new boss.

## 2026-12-07: Silent Night's save remembers which elves the hut has welcomed

"Aino moved in!" shows on the first hut visit only, and the queue item's tests reach the hut through Continue, so the won screen cannot carry the news: the save gains `met`, the elves welcomed, read as 0 when missing and reset by New game with the rest of the save. A separate localStorage switch would survive New game. Lost: the save staying `{ crumbs, perks, nights }`; an old save with a freed elf greets her once more.

## 2026-12-07: Silent Night's night map is its own scene, and the night knows which night it plays

The hut's door opens a `map` scene, which starts the night with `{ bought, played }`; a start without `played` (the story) plays the next unwon night. A win adds to `nights` and frees an elf only when `played` equals `nights` won, so `nights` stays a count and the save needs no migration. `BUILT` in `home/nights.ts` locks every night a quest has not built yet. Lost: Enter from the hut starting a night with one key; it now takes two.
