# Glossary

<!-- One `## Term` heading per entry, definition below it. Alphabetical. -->

## Banish

Taking a level-up card's upgrade out of the night's pool and dealing a fresh card in its place (`banish` in `night/gifts.ts`): 2 a night, 3 with the hut's Banish perk.

## Belt

A conveyor belt on night 4's factory floor (`night/belts.ts`): a strip on the 512 px tile that carries the Wichtel and every grump on it at 40 px/s along its way. A belt is not the delivery ring's ground: a hut never lights with its ring on one.

## Caroler

Silent Night's night-2 grump (`night/carolers.ts`): a Humbug in a green bobble hat and scarf that stops 60 px from the Wichtel and sings. Inside its 40 px song ring he walks at 60 % speed.

## Clockwork Colonel

Night 4's boss (`night/colonel.ts`), a `General` subclass: a big wind-up nutcracker who fires a cork from a toy cannon and sends a wind-up squad out after it. "Colonel" on the end screens.

## Evolution

A one-tier level-up card that changes a tier-5 gift once its paired lever or passive is taken too, at any tier, for example Blizzard from Icicle 5 and Quick hands. Every offer holds it until it is taken, and it keeps the gift's slot.

## Frost

A night's opt-in harder mode, turned on with the snowflake under its sign on the night map (`night/frost.ts`): tougher grumps and bigger waves, and the hut counts the night's crumbs 1.5x. A night won on it shows a frost star on its sign. Not the Frost Grump, night 3's boss.

## Frost Grump

Silent Night's night-3 boss (`night/frostgrump.ts`), a `General` subclass: he lobs three big snowballs whose landing shadows show during his telegraph, then slides 120 px in a straight line.

## General (in code)

`night.general`, the `General` class and the horde kind `GENERAL` hold whichever boss the night ends on: the Grumpy General on night 1, the Choirmaster (a `General` subclass) on night 2, the Frost Grump on night 3, the Clockwork Colonel on night 4, the Humbug King on night 5.

## Guard squad

Night 5's wind-up squad in the King's colours (`horde.royal` on a nutcracker): each time its keys stop turning it turns to march at the Wichtel, where a plain wind-up squad marches on along its line.

## Humbug King

Night 5's boss (`night/king.ts`), a `General` subclass of 48x64 px with the snow globe that holds Santa: three phases of a third of his grump bar each, the General's charge, then the Frost Grump's snowballs on top, then the Choirmaster's notes, with a 2 s shout between phases. "King" on the end screens.

## Ice

The lake's slippery patches (`night/ice.ts`, about a third of night 3's ground): on them the Wichtel's velocity eases to the keys over 0.8 s, so he slides on after they are released.

## Ice Humbug

Night 5's Humbug in the King's colours (`horde.royal` on a Humbug): on ice its velocity eases over 0.8 s as the Wichtel's does, so it overshoots when he steps aside.

## Night map

Silent Night's screen after the hut's door (`home/map.ts`): a row of five night signs, one per night on the road to Santa. A night's sign is open once the nights before it are won and the night is built, else locked.

## Passive

A level-up upgrade with tiers and no slot, beside the cookie levers: the Workshop's Warm scarf, Lantern and Lucky sock.

## Snowball grump

Silent Night's night-3 grump (`night/throwers.ts`, kind `SNOWBALLER`): a Humbug in a blue bobble toque that stops 100 px from the Wichtel and lobs a snowball at his spot every 3 s after a 0.5 s wind-up. Its landing shadow shows where it lands; a hit costs a mug.

## Wichtel

The player character: a small Christmas house gnome with a pointed red hat, after the folk-tale tonttu. Call it Wichtel, not elf.

## Wind-up squad

Night 4's nutcracker row (`horde.wound`): it marches 2 s, then stands still 1.5 s while the keys in its backs turn, and marches again. Night 1's rows never stop.

## Workshop

The hut's second shelf (`WORKSHOP` in `home/perks.ts`): six skills bought once with kept crumbs, three gifts and three passives, each only in a night's level-up pool once bought ("In the pool"). The first shelf is "Perks".
