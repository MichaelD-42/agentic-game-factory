# Silent Night: Banish

kind: feature
done when: a test banishes a card and reads a new card in its place, that upgrade never offered again that night, and the count fall from 2 to 1; a test buys the Banish perk and reads 3; a test resizes the view while a refused card shakes and, once the shake's 240 ms have passed, reads that card at its place in the new layout, centred with the others, and fully opaque; `bun run check` passes
spec: .brain/specs/2026-12-12-silent-night-quest-20-design.md
source: backlog
resume: ab7f297; Important fix: the item's layout, examples/silent-night/night/cards.ts:207 a resize during a refused card's 240 ms shake leaves that card and its hit area at the old x, because the shake tween overwrites the x layout() sets

The spec's "Banish" section: 2 Banishes a night under the level-up cards (or B), each removing an upgrade from that night's pool and dealing a fresh card; a one-tier Banish perk at 120 crumbs on the Perks shelf makes it 3. All of it is built on the kept branch, with the touch flow: a tap on the button arms a Banish, the next card tapped is banished, and a refused armed Banish stays armed and shakes the card.

Ruling (the person, 2026-12-19): fix the shake, then ship. On a resize the shake stops and the card takes its new place. Stop only the shake's own tween: `killTweensOf(card)`, which the review suggested, would also stop the card's fade-in and could leave it half transparent. The shake looks as it does now.

Not in scope: the perk's price beside the dearer hut of the stuck quest 21 item, and any other change to the touch flow.
Tests: Vitest in `night/gifts.test.ts` for the pool rule; `home/perks.test.ts` for the perk; `examples/silent-night/cards.spec.ts` for the banish flow, the count and the resize during the shake.
Tunable: none
