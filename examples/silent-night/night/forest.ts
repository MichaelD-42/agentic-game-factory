import Phaser from "phaser";
import type { Chimney } from "./chimneys";
import type { Night } from "./night";
import { BUSH_KEYS, PROPS, TREES } from "./woods";

// The endless forest: one period of trees, wrapped around the camera so it never ends and never
// allocates. The period is wider and taller than the widest view plus a tree, so no tree shows twice.
const PERIOD_W = 1280;
const PERIOD_H = 1280; // square: a portrait phone's view is taller than wide
const THICKETS = 46; // clumps of firs with open snow between them
const PER_THICKET = 7;
const SPREAD = 34; // px a thicket's trees stray from its centre
const LONERS = 34;
const SCATTERED = 70; // stumps, logs and bushes in the open snow
const MARGIN = 48; // px beyond the view's edge where a tree wraps, more than the biggest fir
const SEE_THROUGH = 0.45; // alpha of a tree standing in front of the Wichtel, so he never vanishes
const CLEAR = 36; // px beside and behind a hut no tree stands
const TALL = 52; // px in front of it: the tallest fir and a little snow
const SMALL = TREES.filter((key) => !/^fir-[a-z]+$/.test(key)); // lone trees: mid firs and saplings
const ROOM = 46; // px around the General every tree fades within, so none hides him or his "!"
const CLEARING = 64; // px around the start kept free so the first look is the Wichtel, not a trunk

export class Forest {
  private readonly snow: Phaser.GameObjects.TileSprite;
  private readonly trees: Phaser.GameObjects.Image[] = [];
  private readonly tall: boolean[] = []; // firs and saplings, not the bushes, logs and stumps that hide no one
  private readonly baseX: number[] = [];
  private readonly baseY: number[] = [];

  constructor(scene: Phaser.Scene, startX: number, startY: number) {
    this.snow = scene.add.tileSprite(0, 0, 1, 1, "snow").setOrigin(0).setScrollFactor(0).setDepth(-1e6);
    const random = new Phaser.Math.RandomDataGenerator(["forest"]);
    const plant = (x: number, y: number, key: string) => {
      if (Math.hypot(x - startX, y - startY) < CLEARING) return;
      this.tall.push(TREES.includes(key));
      this.baseX.push(x);
      this.baseY.push(y);
      this.trees.push(
        scene.add
          .image(0, 0, key)
          .setOrigin(0.5, 1)
          .setFlipX(random.frac() < 0.5),
      );
    };
    for (let t = 0; t < THICKETS; t++) {
      const cx = random.between(0, PERIOD_W - 1);
      const cy = random.between(0, PERIOD_H - 1);
      for (let i = 0; i < PER_THICKET; i++) {
        const key = random.frac() < 0.2 ? random.pick(BUSH_KEYS) : random.pick(TREES);
        plant(cx + random.normal() * SPREAD, cy + random.normal() * SPREAD * 0.6, key);
      }
    }
    for (let i = 0; i < LONERS; i++) {
      plant(random.between(0, PERIOD_W - 1), random.between(0, PERIOD_H - 1), random.pick(SMALL));
    }
    for (let i = 0; i < SCATTERED; i++) {
      plant(random.between(0, PERIOD_W - 1), random.between(0, PERIOD_H - 1), random.pick(PROPS));
    }
  }

  /**
   * Moves the snow and every tree to the camera's view, depth by screen y so the Wichtel walks behind
   * trees; a tree in front of him at (wx, wy) turns see-through.
   */
  follow(cam: Phaser.Cameras.Scene2D.Camera, wx: number, wy: number, n: Night) {
    if (this.snow.width !== cam.width || this.snow.height !== cam.height)
      this.snow.setSize(cam.width, cam.height);
    this.snow.setTilePosition(Math.round(cam.scrollX), Math.round(cam.scrollY));
    const left = cam.scrollX - MARGIN;
    const top = cam.scrollY - MARGIN;
    for (let i = 0; i < this.trees.length; i++) {
      const x = left + wrap(this.baseX[i] - left, PERIOD_W);
      const y = top + wrap(this.baseY[i] - top, PERIOD_H);
      const tree = this.trees[i];
      const covers = y > wy && y - tree.height < wy - 4 && Math.abs(x - wx) < tree.width * 0.35 + 4;
      tree
        .setPosition(Math.round(x), Math.round(y))
        .setDepth(y - cam.scrollY)
        .setVisible(!inTheWay(n.chimney, x, y))
        .setAlpha((covers ? SEE_THROUGH : 1) * (this.tall[i] ? room(n, x, y) : 1));
    }
  }
}

/** Whether a tree at (x, y) would hide a hut or the lit one's sleigh: it steps aside, so neither stands in a thicket. */
function inTheWay(c: Chimney, x: number, y: number) {
  if ((c.lit || c.delivered > 0) && near(x - c.x, y - c.y)) return true;
  if (!c.lit) return false;
  return near(x - c.sleighX, y - c.sleighY) || (c.delivered > 0 && near(x - c.lastX, y - c.lastY));
}

/** How much of a tree at (x, y) shows beside the awake General: 0 near him, all of it half a ROOM further out. */
function room({ general: g, horde }: Night, x: number, y: number) {
  if (g.slot < 0) return 1;
  const d = Math.hypot(x - horde.x[g.slot], (y - horde.y[g.slot] - ROOM / 3) * 0.8); // a tree in front hides more than one behind
  return Phaser.Math.Clamp((2 * d) / ROOM - 2, 0, 1);
}

function near(dx: number, dy: number) {
  return Math.abs(dx) < CLEAR && dy > -CLEAR && dy < TALL;
}

function wrap(value: number, period: number) {
  return ((value % period) + period) % period;
}
