# Glossary

<!-- One `## Term` heading per entry, definition below it. Alphabetical. -->

## Caroler

Silent Night's night-2 grump (`night/carolers.ts`): a Humbug in a green bobble hat and scarf that stops 60 px from the Wichtel and sings. Inside its 40 px song ring he walks at 60 % speed.

## Frost Grump

Silent Night's night-3 boss (`night/frostgrump.ts`), a `General` subclass: he lobs three big snowballs whose landing shadows show during his telegraph, then slides 120 px in a straight line.

## General (in code)

`night.general`, the `General` class and the horde kind `GENERAL` hold whichever boss the night ends on: the Grumpy General on night 1, the Choirmaster (a `General` subclass) on night 2, the Frost Grump on night 3.

## Ice

The lake's slippery patches (`night/ice.ts`, about a third of night 3's ground): on them the Wichtel's velocity eases to the keys over 0.8 s, so he slides on after they are released.

## Night map

Silent Night's screen after the hut's door (`home/map.ts`): a row of five night signs, one per night on the road to Santa. A night's sign is open once the nights before it are won and the night is built, else locked.

## Snowball grump

Silent Night's night-3 grump (`night/throwers.ts`, kind `SNOWBALLER`): a Humbug in a blue bobble toque that stops 100 px from the Wichtel and lobs a snowball at his spot every 3 s after a 0.5 s wind-up. Its landing shadow shows where it lands; a hit costs a mug.

## Wichtel

The player character: a small Christmas house gnome with a pointed red hat, after the folk-tale tonttu. Call it Wichtel, not elf.
