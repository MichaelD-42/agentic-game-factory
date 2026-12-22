---
paths:
  - "src/**"
  - "examples/**"
  - "studio/**"
---

# Art and sound

- Pixel art: the example's canvas is 1920x1080, `Scale.FIT`, `smoothPixelArt: true`; its level
  camera draws a 960x540 art grid at zoom 2 (`systems/camera.ts`), a second camera the HUD on the
  same grid (`ui/bands.ts`), and the title its 320x180 grid at zoom 6 (`shell/title/workshop.ts`). Text and the code icons keep
  the 320x180 layout, 3 art pixels per font pixel.
- The example's art is generated and built into lossless WebP files next to the code (`examples/present/assets/`,
  made by the `studio` skill); small sprites are code, a grid of characters each, drawn to a texture
  at boot (`bake` in `examples/present/design/art.ts`). Sound is code (`examples/present/systems/sound.ts`).
- Assets are drawn in code, made by the person (or their child), or downloaded as below. Reference
  games give mechanics, never art, characters or names.
- To use an image or sound file in the person's game: put it in the game's `assets/`, import it and
  load it in `preload()` (`import player from "./assets/player.png"`,
  `this.load.image("player", player)`), and add a row to the game's `CREDITS.md` with name, author,
  licence and source URL. Download a file only after the person agrees, and only
  under CC0 or a licence the person accepted.
