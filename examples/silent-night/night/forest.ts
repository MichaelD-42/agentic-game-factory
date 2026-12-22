import Phaser from "phaser";
import type { Night } from "./night";
import type { Place } from "./places";
import { OLD, SMALL, TREES, grove } from "./woods";
import { HOUSES, streets } from "./streets";
import { SHORE, TILE, offIce, onIce } from "./ice";
import { BELT } from "./belts";
import { FLOORS } from "./floor";
import { ground as tile } from "./grounds";
import { Fairy } from "./fairy";
import { Fireflies } from "./fireflies";
import { Shades } from "./shades";
import { Robin } from "./robin";
import { Light, REACH, shines } from "./light";
import { Alive } from "./alive";
import { Families } from "./families";
import { Party } from "./party";
import { Prank } from "./prank";
import { Mine } from "./mine";
import { Vignette } from "./vignette";
import { flat, furnish, high } from "./furnish";
import { kindOf } from "./scenery";

// The endless forest: one period of trees, wrapped around the camera so it never ends and never
// allocates. The period is wider and taller than the widest view plus a tree, so no tree shows twice.
const PERIOD = 1280; // square: a portrait phone's view is taller than wide
const MARGIN = 84; // px beyond the view's edge where a tree wraps, more than the biggest fir
const SWAY = 20; // px outside the view a prop still draws: its smoke, hop and snow
const SEE_THROUGH = 0.45; // alpha of a tree standing in front of the Wichtel, so he never vanishes
const CLEAR = 62; // px beside and behind a hut no tree stands
const TALL = 82; // px in front of it: the tallest fir and a little snow
const ROOM = 46; // px around the General every tree fades within, so none hides him or his "!"
const CLEARING = 64; // px around the start kept free so the first look is the Wichtel, not a trunk
const VILLAGE = 3 * TILE; // px: the village's period, three lane tiles, so its cottages keep to the lanes, as the market's booths do
const PILLARS = ["pillar", "pillar-short"]; // the castle's ice pillars, standing where the woods' trees do
const LETTERED = ["blocks", "toys"]; // mirrored, their letters read backwards

export class Forest {
  private readonly scene: Phaser.Scene;
  private readonly snow: Phaser.GameObjects.TileSprite;
  private readonly trees: Phaser.GameObjects.Image[] = [];
  private readonly flat: boolean[] = []; // lies on the ground, under everyone
  private readonly tall: boolean[] = []; // firs and saplings, not the bushes, logs and stumps that hide no one
  private readonly beyond: number[] = []; // px outside the view each still counts: one that shines lights what is in it
  private readonly baseX: number[] = [];
  private readonly baseY: number[] = [];
  readonly fairy: Fairy; // read by tests
  readonly light: Light; // read by tests
  readonly fireflies?: Fireflies; // the enchanted forest's, read by tests
  readonly party: Party; // read by tests
  readonly robin?: Robin; // under an open sky, read by tests
  readonly families: Families; // read by tests
  readonly prank: Prank; // read by tests
  readonly mine: Mine; // the child's snowman, read by tests
  readonly vignette: Vignette; // read by tests
  private readonly alive: Alive;
  private readonly shades: Shades;
  private now?: Night;
  private readonly blocked = (x: number, y: number) => this.now !== undefined && inTheWay(this.now, x, y);
  private readonly period: number;
  private readonly factory: boolean; // the floor's belts run: its tile steps through FLOORS

  /** Night 1's woods; night 2's village, cottages along snowy lanes, a few firs between; the enchanted
   * forest's moss, as wooded; the lake, firs on the snow between its ice; the Christmas market, booths along cobbled aisles; the bakery's tiles; the factory's floor, bare but for
   * its belts; or the castle's floor, ice pillars where the woods' trees stand, off its ice. */
  constructor(
    scene: Phaser.Scene,
    startX: number,
    startY: number,
    ground: Place["ground"],
    snowman: readonly number[],
  ) {
    this.factory = ground === "factory";
    const indoors = this.factory || ground === "bakery"; // no tree grows there
    this.period = ground === "woods" || ground === "forest" ? PERIOD : VILLAGE; // the village's and the lake's repeat with their tile
    this.snow = scene.add
      .tileSprite(0, 0, 1, 1, tile(scene, ground))
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(-1e6);
    const random = new Phaser.Math.RandomDataGenerator(["forest"]);
    const stand = (x: number, y: number, key: string) => {
      if (Math.hypot(x - startX, y - startY) < CLEARING) return;
      this.tall.push([...TREES, ...PILLARS, ...HOUSES].includes(key) || high(key));
      this.flat.push(flat(key));
      this.beyond.push(shines(key) ? REACH : SWAY);
      this.baseX.push(x);
      this.baseY.push(y);
      this.trees.push(
        scene.add
          .image(0, 0, key)
          .setOrigin(0.5, 1)
          .setFlipX(random.frac() < 0.5 && !LETTERED.includes(kindOf(key))),
      );
    };
    const plant = (x: number, y: number, key: string) => {
      if (ground === "castle") {
        if (!TREES.includes(key)) return; // a bare floor between the pillars
        key = PILLARS[Number(SMALL.includes(key))];
      }
      const { width, height } = scene.textures.getFrame(key);
      if (ground === "lake" && !offIce(x, y, width, height)) return; // nothing stands on the ice
      if (ground === "castle" && (onIce(x, y) || onIce(x - SHORE, y) || onIce(x + SHORE, y))) return;
      stand(x, y, key);
    };
    if (ground === "village" || ground === "market") streets(ground, this.period, random, plant);
    else if (!indoors) grove(this.period, random, plant, ground === "forest" ? OLD : undefined);
    furnish(ground, this.period, random, stand, (x, y, w, h) => this.free(x, y, w, h));
    this.shades = new Shades(scene);
    this.fairy = new Fairy(scene);
    if (!indoors && ground !== "castle") this.robin = new Robin(scene, startX, startY);
    if (ground === "forest") this.fireflies = new Fireflies(scene);
    this.party = new Party(scene);
    this.light = new Light(scene, [...this.trees, this.party.tree, this.party.fire]);
    this.alive = new Alive(scene, this.trees);
    this.prank = new Prank(scene, this.trees, this.alive);
    this.families = new Families(scene, this.trees);
    this.mine = new Mine(scene, snowman, startX, startY, this.period);
    this.vignette = new Vignette(scene, ground, this.shades);
    this.scene = scene;
  }

  /** What stands or flies among the trees and is none of them. */
  private around(cam: Phaser.Cameras.Scene2D.Camera, wx: number, wy: number, n: Night) {
    const time = this.scene.time.now / 1000;
    this.now = n;
    this.robin?.draw(wx, wy, cam.scrollY, time);
    this.fireflies?.draw(cam, time);
    this.vignette.draw(n, cam, time, this.blocked);
    this.mine.draw(cam, wx, wy, time, this.blocked);
    const [body] = this.mine.figure.layers;
    if (body.visible) this.shades.cast(body.x, body.y - 1, body.width);
  }

  /** Whether a prop at (x, y) hides neither a house nor the little scene. */
  private clear(x: number, y: number) {
    return !this.blocked(x, y) && !this.vignette.covers(x, y);
  }

  /** Whether nothing planted so far overlaps a prop `w` by `h` at (x, y). */
  private free(x: number, y: number, w: number, h: number) {
    return this.trees.every(
      (tree, i) =>
        Math.abs(this.baseX[i] - x) > (tree.width + w) / 2 + 2 ||
        this.baseY[i] < y - h - 2 ||
        this.baseY[i] - tree.height > y + 2,
    );
  }

  /** How much of prop `i` at (x, y) shows: see-through while it stands before the Wichtel at (wx, wy). */
  private seen(i: number, x: number, y: number, wx: number, wy: number) {
    const { width, height } = this.trees[i];
    const covers = y > wy && y - height < wy - 4 && Math.abs(x - wx) < width * 0.35 + 4;
    return covers && !this.flat[i] ? SEE_THROUGH : 1;
  }

  /**
   * Moves the snow and every tree to the camera's view, depth by screen y so the Wichtel walks behind
   * trees; a tree in front of him at (wx, wy) turns see-through.
   */
  follow(cam: Phaser.Cameras.Scene2D.Camera, wx: number, wy: number, n: Night) {
    if (this.snow.width !== cam.width || this.snow.height !== cam.height)
      this.snow.setSize(cam.width, cam.height);
    this.snow.setTilePosition(Math.round(cam.scrollX), Math.round(cam.scrollY));
    if (this.factory) this.snow.setTexture(FLOORS[Math.floor(n.clock * BELT) % FLOORS.length]); // a tread a px each 1/40 s: 40 px/s
    const time = this.scene.time.now / 1000;
    const left = cam.scrollX - MARGIN;
    const top = cam.scrollY - MARGIN;
    const { alive } = this;
    alive.begin(time);
    this.shades.begin();
    this.around(cam, wx, wy, n);
    for (let i = 0; i < this.trees.length; i++) {
      const x = left + wrap(this.baseX[i] + alive.dx[i] - left, this.period);
      const y = top + wrap(this.baseY[i] + alive.dy[i] - top, this.period);
      const tree = this.trees[i];
      // out of view it is neither placed nor sorted: most of a period is
      tree.setVisible(this.clear(x, y) && within(cam, x, y, tree, this.beyond[i]));
      if (!tree.visible) continue;
      tree.setPosition(Math.round(x), Math.round(y)).setDepth(this.flat[i] ? -1e5 : y - cam.scrollY);
      tree.setAlpha(this.seen(i, x, y, wx, wy) * (this.tall[i] ? room(n, x, y) : 1));
      if (!this.flat[i]) this.shades.cast(Math.round(x), Math.round(y) - 1, tree.width);
      alive.stir(i, tree, wx, wy, time);
      this.fairy.hang(tree, wx, wy, time);
    }
    alive.done();
    this.shades.done();
    this.families.draw(cam.scrollY, time);
    this.prank.draw(wx, wy, cam.scrollY, time);
    this.fairy.done();
    this.party.draw(n, cam.scrollY, time);
    this.light.draw(n, wx, wy, cam, time);
  }
}

/** Whether a prop standing at (x, y) shows in the view or up to `beyond` px outside it. */
function within(
  { scrollX, scrollY, width, height }: Phaser.Cameras.Scene2D.Camera,
  x: number,
  y: number,
  prop: Phaser.GameObjects.Image,
  beyond: number,
) {
  const aside = prop.width / 2 + beyond;
  return (
    x > scrollX - aside &&
    x < scrollX + width + aside &&
    y > scrollY - beyond &&
    y < scrollY + height + prop.height + beyond
  );
}

/** Whether a tree at (x, y) would hide a hut, the sauna or the lit one's sleigh: it steps aside, so neither stands in a thicket. */
function inTheWay({ chimney: c, sauna: s }: Night, x: number, y: number) {
  if (s.stands && near(x - s.x, y - s.y)) return true;
  for (let k = 0; k < c.delivered; k++) if (near(x - c.doneX[k], y - c.doneY[k])) return true;
  return c.lit && (near(x - c.x, y - c.y) || near(x - c.sleighX, y - c.sleighY));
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
