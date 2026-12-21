import type Phaser from "phaser";
import { MAX_VIEW } from "../view";

const LAYERS = [
  { alpha: 0.4, fall: 55, sway: 5 },
  { alpha: 0.75, fall: 30, sway: 8 },
]; // far, then near: `fall` in ms a px

/** Snow over the whole screen; with `card`, inside it at index `at`, so the lines on it stay clear of the flakes. */
export class Snowfall {
  private readonly layers: Phaser.GameObjects.TileSprite[];

  constructor({ add }: Phaser.Scene, card?: Phaser.GameObjects.Container, at = 0) {
    const from = card ? -MAX_VIEW : 0; // round the card's middle
    this.layers = LAYERS.map(({ alpha }) =>
      add
        .tileSprite(from, from, (card ? 2 : 1) * MAX_VIEW, (card ? 2 : 1) * MAX_VIEW, "flakes")
        .setOrigin(0)
        .setAlpha(alpha),
    );
    card?.addAt(this.layers, at);
  }

  draw(now: number) {
    this.layers.forEach((layer, k) => {
      const { fall, sway } = LAYERS[k];
      layer.setTilePosition(Math.round(Math.sin(now / 1600 + k) * sway + k * 97), Math.round(-now / fall));
    });
  }
}
