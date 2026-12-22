import "@fontsource/press-start-2p/latin-400.css";
import Phaser from "phaser";
import { NightScene } from "./night/scene";
import { SleepyScene } from "./night/sleepy";
import { CardsScene } from "./night/cards";
import { SackScene } from "./night/sack";
import { WonScene } from "./night/won";
import { CreditsScene } from "./home/credits";
import { HomeScene } from "./home/scene";
import { WardrobeScene } from "./home/wardrobe";
import { MapScene } from "./home/map";
import { MenuScene } from "./home/menu";
import { IntroScene } from "./night/intro";
import { EndingScene } from "./night/ending";
import { openMenu } from "./night/pause";
import { hotkey } from "./night/settings";
import { sound } from "./night/sound";
import { page } from "./lang";
import { ART_H, ART_W, zoomFor } from "./view";

page();

// Before the first text, or Phaser draws a fallback font; a failed load still starts the game.
await document.fonts.load('8px "Press Start 2P"').catch(() => undefined);

// Before Phaser's own listener, so Escape never counts as the any key a screen waits for.
hotkey("Escape", () => {
  if (game.scene.isActive("menu")) game.scene.getScene<MenuScene>("menu").back();
  else openMenu(game);
});

const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: ART_W,
  height: ART_H,
  pixelArt: true,
  backgroundColor: "#0b1118",
  audio: { noAudio: true }, // sound plays on the game's own AudioContext (night/sound.ts)
  input: { activePointers: 2 }, // a second thumb taps the speaker while the first steers
  scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [
    MenuScene, // the first one opens the game
    IntroScene,
    NightScene,
    SleepyScene,
    CardsScene,
    SackScene,
    WonScene,
    HomeScene,
    WardrobeScene,
    MapScene,
    CreditsScene,
    EndingScene,
  ],
});

// One backing pixel per art pixel, scaled by CSS to a whole number of device pixels, so every art
// pixel is the same size on any screen; the view grows on the longer side to fill the window.
function fit() {
  const dpr = devicePixelRatio || 1;
  const w = innerWidth * dpr;
  const h = innerHeight * dpr;
  const zoom = zoomFor(w, h);
  game.scale.resize(Math.ceil(w / zoom), Math.ceil(h / zoom));
  game.scale.setZoom(zoom / dpr);
}
fit();
addEventListener("resize", fit);
// On window so your tests can read game state, as the example's tests read it there.
Object.assign(window, { game, sound });
