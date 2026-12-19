# Silent Night: Banish: design

Queue item 007. Built on its kept branch; what is left is the resize during a refused card's shake.

## Problem Statement

A level-up offers cards the player does not want, and the same ones come back all night. With more gifts and passives in the pool, steering a night towards a plan is mostly luck.

## Solution

Twice a night the player can banish a card: its upgrade leaves the night's pool and a fresh card takes its place at once. A hut perk makes it three times. It works by key and by touch, and a Banish that cannot happen says so without costing anything.

## User Stories

1. As a player, I want to banish a card I do not want, so that I choose from cards that fit my plan.
2. As a player, I want a fresh card dealt in the banished card's place, so that the choice stays as wide as before.
3. As a player, I want a banished upgrade to stay away for the rest of the night, so that the Banish is worth spending.
4. As a player, I want the next night's pool to be whole again, so that a Banish never costs me an upgrade for good.
5. As a player, I want to see how many Banishes I have left beside the cards, so that I can save one for later.
6. As a player on a keyboard, I want B to banish the chosen card, so that I never leave the keys.
7. As a player on a phone, I want to tap Banish and then any card, so that I can reach every card without a hover.
8. As a player on a phone, I want the button to say "Tap a card" while it is armed, so that I know the next tap banishes instead of taking.
9. As a player on a phone, I want a second tap on the button to disarm it, so that I can change my mind.
10. As a player, I want a card that cannot be banished to shake, so that I see my Banish was refused and not lost.
11. As a player on a phone, I want a refused Banish to stay armed, so that tapping again never takes a card by surprise.
12. As a player, I want the button dimmed when no Banish is left, so that I do not try in vain.
13. As a player, I want hot cocoa to be safe from Banish, so that the fallback card is always there.
14. As a player, I want to buy a third Banish a night in the hut, so that my crumbs buy more control.
15. As a player who rotates the phone or resizes the window, I want every card in its right place afterwards, even one that was shaking, so that I can tap what I see.
16. As a player who resizes while the cards fade in, I want them to finish fading in, so that no card stays half transparent.

## Implementation Decisions

- The rule lives with the level-up rules of the simulation, not in the card screen: it takes a card's place in the open offer and answers whether the Banish happened. The night holds its Banishes left.
- The fresh card is a legal upgrade not already on show, drawn with the night's own seeded random numbers so a night replays. With nothing fresh left, cocoa is dealt, once.
- Refused: no Banish left, cocoa itself, or nothing to deal because cocoa already shows. A refusal changes nothing in the night.
- The card screen only draws the offer. It holds whether the button is armed; a successful Banish disarms it, a refused one does not.
- The banished place becomes the chosen card.
- The perk has one tier on the Perks shelf at 120 crumbs. Item 010 then scales it with every other hut price.
- A resize stops the shake and puts the card at its new place. Only the shake's own tween is stopped, because stopping every tween of the card would also stop its fade-in. The shake's look does not change.

## Testing Decisions

- Tests read what a player or the night can see: the offer, the count, the card's name, place and opacity. None reads the screen's private state.
- Two seams, both existing: the simulation driven headless, and the running game read through `window.game` in the browser.
- Headless: the pool rule over many seeds, the refusals, and cocoa dealt once. The perk's count and price sit with the other perk tests.
- Browser: B banishes and the count falls from 2 to 1; the touch flow on a phone-sized screen; a refused armed Banish stays armed; a resize during the shake, read after its 240 ms, leaves the card centred with the others and fully opaque.
- Prior art: the existing level-up card tests, the hut shop's refused buy, and the phone-sized tests of the card and hut screens.

## Out of Scope

- Banishing cocoa, undoing a Banish, or Banishes carried to another night.
- Any other change to the touch flow.
- The hut's dearer prices (item 010).
