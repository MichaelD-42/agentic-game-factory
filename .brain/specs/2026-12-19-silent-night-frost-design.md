# Silent Night: Frost: design

Queue item 008. Built and reviewed on its kept branch; what is left is the wider sleep bar.

## Problem Statement

A player who has won a night and bought perks finds its replay too easy, and has no reason to replay it beyond a few crumbs.

## Solution

Each open sign on the night map has a snowflake. Turned on, that night is played on Frost: tougher grumps and bigger waves, with 1.5x the crumbs for the hut. A win on Frost leaves a frost star on the sign.

## User Stories

1. As a player, I want to turn Frost on for a night on the night map, so that I choose when I want a harder one.
2. As a player, I want Frost set for each night by itself, so that one hard night does not make the others hard.
3. As a player, I want Frost off until I turn it on, so that nothing gets harder behind my back.
4. As a player on a keyboard, I want F to toggle Frost for the chosen sign, so that arrows and WASD still choose signs.
5. As a player on a phone, I want a thumb-sized snowflake to tap, so that toggling Frost never starts the night by mistake.
6. As a player, I want the map to say in one line what Frost does, so that I know the price and the reward.
7. As a player, I want tougher grumps on Frost, so that my upgrades are put to the test.
8. As a player, I want more Humbugs and longer rows on Frost, so that I have to move more.
9. As a player, I want the hut to keep 1.5x the crumbs of a Frost night, won or slept through, so that the risk pays.
10. As a player, I want the joy bar to count each crumb once on Frost, so that the extra crumbs do not cancel the difficulty.
11. As a player, I want a frost star on the sign of a night I won on Frost, so that I can show what I did.
12. As a player, I want my Frost choices and stars to survive a reload, so that I do not set them again.
13. As a player with an older save, I want it to load with Frost off and everything else intact, so that an update costs me nothing.
14. As a player, I want no snowflake on a locked sign, so that I am not offered what I cannot play.
15. As a player, I want the boss no tougher on Frost, so that the night is harder and the last fight does not drag.

## Implementation Decisions

- Frost is applied to a fresh night before its first step, so the grumps already on the ring are Frost grumps too. A night without it plays as before.
- Every grump but a boss has 130 % of its grump points and every row 120 % of its soldiers, each rounded up, so every grump and row meets the range and not only the lever. Humbugs come 1.2x as often.
- The save gains two fields, the nights set to Frost and the nights won on Frost, one bit a night. They are parsed like the rest: missing or corrupt reads as none.
- The 1.5x applies where the hut keeps a night's crumbs, rounded to whole crumbs, and nowhere else.
- The sleep bar is 40 % to 80 % of the skilled bot's night-1 Frost nights. It was 70 % at most; the built levers, already at the floor of their ranges, gave 59 of 80. Frost is opt-in, and the bot plays it without one hut perk.

## Testing Decisions

- Tests read the save, the map's shown state and whole simulated nights, never a lever's internals.
- Two seams, both existing: the simulation driven headless, and the running game read through `window.game` in the browser. The save's parsing is tested beside its other fields.
- Headless: the sleep bar over 40 seeds on each of the two rings, and the points and wave ranges for every minute and kind of grump.
- Browser: Frost turned on for night 1, won, with 1.5x the crumbs kept and the star on the sign after a reload; toggling by F and by tap; no snowflake on a locked sign.
- Prior art: the skilled player's night-1 bar, the save's fallback tests, and the night map's tests.

## Out of Scope

- A sleep bar for Frost on nights 2 to 5.
- Tougher bosses, new grumps or new art on Frost.
- Retuning Frost after the busier opening; item 010 may move its levers inside the ranges of 30 % to 60 % more points and 20 % to 50 % bigger waves.
