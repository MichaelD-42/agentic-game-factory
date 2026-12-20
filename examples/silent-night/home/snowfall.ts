import type Phaser from "phaser";
import { MAX_VIEW } from "../view";

const LAYERS = [
  { alpha: 0.4, fall: 55, sway: 5 },
  { alpha: 0.75, fall: 30, sway: 8 },
]; // far, then near: `fall` in ms a px

/** Snow over the whole screen. */
export class Snowfall {
  private readonly layers: Phaser.GameObjects.TileSprite[];

  constructor({ add }: Phaser.Scene) {
    this.layers = LAYERS.map(({ alpha }) =>
      add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, "flakes").setOrigin(0).setAlpha(alpha),
    );
  }

  draw(now: number) {
    this.layers.forEach((layer, k) => {
      const { fall, sway } = LAYERS[k];
      layer.setTilePosition(Math.round(Math.sin(now / 1600 + k) * sway + k * 97), Math.round(-now / fall));
    });
  }
}
