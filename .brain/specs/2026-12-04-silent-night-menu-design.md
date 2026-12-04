# Silent Night: game menu — design

**Why.** With a save the game opens on the hut, where the person got stuck and found no way to start from the beginning.
`GAME.md` promises a pause (Escape or an icon) that was never built.

**Approaches.** One Phaser menu scene for both the start and the pause (picked by the person). A "New game" button in the
hut: smaller, but the game still opens on the hut and has no pause. An HTML menu over the canvas: breaks the pixel look.

**Design.**

- The game always opens on the menu: "Continue" (only with a save, selected first) opens the hut; "New game" plays the
  story, then the first night.
- With a save, "New game" first asks "Erase crumbs, perks and elves?", "No" selected. Yes removes only the save: mute
  and shake stay.
- Escape on any screen, or the night's pause icon beside the speaker and shake icons, pauses what runs under the same
  menu; "Continue" resumes it where it stopped.
- Arrows plus Enter or Space, or a tap. Hovering never moves the keys' choice.

**Anti-goals.** No settings screen, no save slots, no accidental erase.
