# Silent Night game menu: implementation plan

**Goal:** one menu screen that opens the game and pauses a night. **Spec:** `.brain/specs/2026-12-04-silent-night-menu-design.md`

**Architecture:** `home/menu.ts` is a Phaser scene `menu`, first in `main.ts`. `NightScene` launches it over the paused
night with `{ paused: true }`. The save's "anything kept?" and its erasing live in `home/stash.ts`.

**Constraints:** erase only after a "No"-first question; only the `silent-night` entry goes; no hover selection; strings as
in the spec.

## Task 1: the start menu

- `home/stash.ts`: `saved(): boolean` (moved from `main.ts`) and `forget(): void`. Unit test in `stash.test.ts`.
- `home/menu.ts`: `MenuScene`, `labels: string[]` read by tests. `night/cards.ts`: up, down, W and S step `pickKeys` too.
- `menu.spec.ts`: a new player sees only "New game", which plays the story; with a save, Continue opens the hut; New game
  then "No" keeps the crumbs, "Yes" erases them and plays the story, the mute choice stays.
- `steps.ts`: `open` starts at the menu; new `hut(page)` continues from it. Specs that waited for the hut use it.

## Task 2: pause

- `NightScene`: Escape and a third `Toggle` with a pause icon open the menu, not while he dozes or the General smiles.
- `menu.spec.ts`: Escape stops `night.clock`, Continue lets it run; New game from there asks first.

## Review focus

- Escape on a level-up, sleepy or won screen does nothing: the night is paused, so its keys are off.
- A key event Phaser runs twice never opens the menu twice or takes an entry twice.
- Blocked storage: the menu shows only "New game", and it still starts.
