import Phaser from "phaser";
import { GENERAL, MAX } from "./horde";
import { HATS } from "./humbugs";
import type { Night } from "./night";
import { play } from "./sound";

export const GUESTS = 8; // a party's grumps: more would hide the ones still grumpy
const START = 3; // guests there before the tree is up and they dance
const COME = 260; // px a calmed grump walks to join
const LEFT = 420; // px from the Wichtel a party is out of every view, and the next can start elsewhere
const ASIDE = 64; // px it keeps from a house and a sleigh
const PACE = 60; // px/s a guest hurries
const WIDE = 27; // px from the tree they dance, half as far up and down
const HOP = 5; // px they hop
const BEAT = 2.2; // hops a second, all together
const SWAY = 0.35; // radians a second the circle turns
const NOTE = 1.4; // s a note rises
const FRAMES = Array.from({ length: GUESTS }, (_, k) => [0, 1].map((frame) => `party-${k % HATS}-${frame}`));

/** Where calmed grumps end up: once they have waddled off, the next few gather round a Christmas tree in red and green Wichtel hats and dance.
 * Looks only: nobody bumps into them, and one party at a time. */
export class Party {
  readonly tree: Phaser.GameObjects.Image; // lit by `light.ts`
  readonly guests: Phaser.GameObjects.Image[]; // read by tests
  private readonly note: Phaser.GameObjects.Image;
  private readonly x = new Float64Array(GUESTS);
  private readonly y = new Float64Array(GUESTS);
  private readonly leaving = new Uint8Array(MAX); // slots that waddled off last frame
  private count = 0; // guests so far
  private there = 0; // of them at the tree
  private last = 0;

  constructor(scene: Phaser.Scene) {
    const hidden = (key: string) => scene.add.image(0, 0, key).setOrigin(0.5, 1).setVisible(false);
    this.tree = hidden("xmas-tree-0");
    this.guests = FRAMES.map(([key]) => hidden(key));
    this.note = hidden("note");
  }

  /** `top`: the view's top edge, as everything that stands sorts by. */
  draw(n: Night, top: number, time: number) {
    const dt = Math.min(0.1, time - this.last);
    this.last = time;
    const { tree, count } = this;
    if (count > 0 && (blocked(n, tree.x, tree.y) || this.away(n) > LEFT)) this.end();
    if (!n.won && !n.asleep) this.invite(n);
    this.there = 0;
    for (let k = 0; k < this.count; k++) this.walk(k, dt, time);
    const on = this.there >= START;
    if (on && !tree.visible) play("party", 0, tree.x - n.wichtel.x);
    tree.setVisible(on || (tree.visible && this.count > 0)).setDepth(tree.y - top);
    for (let k = 0; k < this.count; k++) this.dance(k, top, time);
    const t = (time / NOTE) % 1;
    this.note
      .setVisible(tree.visible)
      .setPosition(
        Math.round(tree.x + Math.sin(Math.floor(time / NOTE) * 2.4) * WIDE),
        Math.round(tree.y - 18 - t * 20),
      )
      .setAlpha(1 - t)
      .setDepth(tree.y - top + WIDE);
  }

  private away({ wichtel: w }: Night) {
    return Math.hypot(this.tree.x - w.x, this.tree.y - w.y);
  }

  private end() {
    this.count = 0;
    this.tree.setVisible(false);
    for (const guest of this.guests) guest.setVisible(false);
  }

  /** A grump whose slot just freed, its waddle over, comes along; the first one's spot is the party's. */
  private invite(n: Night) {
    const { horde } = n;
    for (let i = 0; i < MAX; i++) {
      if (horde.alive[i] && horde.kind[i] !== GENERAL) this.leaving[i] = horde.calm[i] > 0 ? 1 : 0;
      else if (this.leaving[i]) {
        this.leaving[i] = 0;
        this.join(Math.round(horde.x[i]), Math.round(horde.y[i]), n);
      }
    }
  }

  private join(x: number, y: number, n: Night) {
    if (this.count === GUESTS) return;
    if (this.count === 0) {
      if (blocked(n, x, y)) return;
      this.tree.setPosition(x, y);
    } else if (Math.hypot(x - this.tree.x, y - this.tree.y) > COME) return;
    const k = this.count++;
    this.x[k] = x;
    this.y[k] = y;
  }

  /** Guest k hurries to its place in the slowly turning circle. */
  private walk(k: number, dt: number, time: number) {
    const turn = (k / GUESTS) * Math.PI * 2 + time * SWAY;
    const dx = this.tree.x + Math.cos(turn) * WIDE - this.x[k];
    const dy = this.tree.y + (Math.sin(turn) * WIDE) / 2 - this.y[k];
    const d = Math.hypot(dx, dy);
    const step = Math.min(1, (PACE * dt) / (d || 1));
    this.x[k] += dx * step;
    this.y[k] += dy * step;
    if (d < 4) this.there++;
    this.guests[k].setFlipX(dx < 0);
  }

  private dance(k: number, top: number, time: number) {
    const x = Math.round(this.x[k]);
    const on = this.tree.visible;
    const y = Math.round(this.y[k] - (on ? Math.abs(Math.sin(time * Math.PI * BEAT + (k % 2))) * HOP : 0));
    const left = on ? Math.floor(time * BEAT) % 2 === k % 2 : this.guests[k].flipX;
    this.guests[k]
      .setVisible(true)
      .setTexture(FRAMES[k][Math.floor(time * 4 + k) % 2])
      .setFlipX(left)
      .setPosition(x, y)
      .setDepth(this.y[k] - top);
  }
}

/** Whether a party at (x, y) would stand in the way of a house, a sleigh or the sauna. */
function blocked({ chimney: c, sauna: s }: Night, x: number, y: number) {
  if (s.stands && Math.hypot(x - s.x, y - s.y) < ASIDE) return true;
  for (let k = 0; k < c.delivered; k++) if (Math.hypot(x - c.doneX[k], y - c.doneY[k]) < ASIDE) return true;
  return c.lit && (Math.hypot(x - c.x, y - c.y) < ASIDE || Math.hypot(x - c.sleighX, y - c.sleighY) < ASIDE);
}
