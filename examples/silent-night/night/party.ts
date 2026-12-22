import Phaser from "phaser";
import { FLIGHT, GATHERINGS, GUESTS, RAISED, blocked, haul, volley } from "./gatherings";
import { GENERAL, MAX } from "./horde";
import type { Night } from "./night";
import { play } from "./sound";

const START = 3; // guests there before it begins
const COME = 260; // px a calmed grump walks to join
const LEFT = 420; // px from the Wichtel a party is out of every view, and the next can start elsewhere
const PACE = 60; // px/s a guest hurries
const BEAT = 2.2; // turns a second as they dance
const WIDE = 27; // px a note rises beside the middle
const NOTE = 1.4; // s a note rises
const ARC = 16; // px a snowball flies up on its way
const CHEST = 7; // px above a guest's feet it leaves and lands
const SPLASH = 0.12; // of a volley a hit guest is white with snow
const HATS = 4; // paint/night.ts paints a guest in each
const FRAMES = Array.from({ length: GUESTS }, (_, k) => [0, 1].map((frame) => `party-${k % HATS}-${frame}`));
const FIRE = ["campfire-0", "campfire-0~1", "campfire-0", "campfire-0~2"];

/** Where calmed grumps end up: once they have waddled off, the next few gather in red and green Wichtel hats and dance round a
 * Christmas tree, throw snowballs, sing by a fire, conga or build a snowman, by turns (`gatherings.ts`). Looks only: nobody
 * bumps into them, and one party at a time. */
export class Party {
  readonly tree: Phaser.GameObjects.Image; // lit by `light.ts`, as the fire
  readonly fire: Phaser.GameObjects.Image;
  readonly guests: Phaser.GameObjects.Image[]; // read by tests
  kind = 0; // which of GATHERINGS this party is, set by tests
  on = false; // it has begun, read by tests
  private readonly snowman: Phaser.GameObjects.Image;
  private readonly balls: Phaser.GameObjects.Image[]; // each guest's snowball, thrown or carried
  private readonly note: Phaser.GameObjects.Image;
  private readonly spot = { x: 0, y: 0 };
  private midX = 0;
  private midY = 0;
  private readonly x = new Float64Array(GUESTS);
  private readonly y = new Float64Array(GUESTS);
  private readonly leaving = new Uint8Array(MAX); // slots that waddled off last frame
  private count = 0; // guests so far
  private t = 0; // s since it began
  private last = 0;

  constructor(scene: Phaser.Scene) {
    const hidden = (key: string) => scene.add.image(0, 0, key).setOrigin(0.5, 1).setVisible(false);
    this.tree = hidden("xmas-tree-0");
    this.fire = hidden(FIRE[0]);
    this.snowman = hidden("snowman");
    this.guests = FRAMES.map(([key]) => hidden(key));
    this.balls = FRAMES.map(() => hidden("snowball"));
    this.note = hidden("note");
  }

  /** `top`: the view's top edge, as everything that stands sorts by. */
  draw(n: Night, top: number, time: number) {
    const dt = Math.min(0.1, time - this.last);
    this.last = time;
    if (this.count > 0 && (blocked(n, this.midX, this.midY) || this.away(n) > LEFT)) this.end();
    if (!n.won && !n.asleep) this.invite(n);
    let there = 0;
    for (let k = 0; k < this.count; k++) if (this.walk(k, dt)) there++;
    if (!this.on && there >= START) {
      this.on = true;
      play("party", 0, this.midX - n.wichtel.x);
    }
    if (this.on) this.t += dt;
    this.middle(top, time);
    for (let k = 0; k < this.count; k++) this.act(k, top, time);
    this.sing(top, time);
  }

  private away({ wichtel: w }: Night) {
    return Math.hypot(this.midX - w.x, this.midY - w.y);
  }

  private end() {
    this.count = this.t = 0;
    this.on = false;
    this.kind = (this.kind + 1) % GATHERINGS.length;
    for (let k = 0; k < GUESTS; k++) {
      this.guests[k].setVisible(false);
      this.balls[k].setVisible(false);
    }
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
      this.midX = x;
      this.midY = y;
    } else if (Math.hypot(x - this.midX, y - this.midY) > COME) return;
    const k = this.count++;
    this.x[k] = x;
    this.y[k] = y;
  }

  /** Guest k hurries to its place; whether it is there. */
  private walk(k: number, dt: number) {
    const { spot } = this;
    GATHERINGS[this.kind].spot(spot, k, this.t);
    const dx = this.midX + spot.x - this.x[k];
    const dy = this.midY + spot.y - this.y[k];
    const d = Math.hypot(dx, dy);
    const step = Math.min(1, (PACE * dt) / (d || 1));
    this.x[k] += dx * step;
    this.y[k] += dy * step;
    if (Math.abs(dx) > 0.2) this.guests[k].setFlipX(dx < 0);
    return d < 4;
  }

  /** What they gather round; the snowman grows from its foot up. */
  private middle(top: number, time: number) {
    const { prop } = GATHERINGS[this.kind];
    const { tree, fire, snowman, midX: x, midY: y } = this;
    tree
      .setVisible(this.on && prop === "tree")
      .setPosition(x, y)
      .setDepth(y - top);
    fire
      .setVisible(this.on && prop === "fire")
      .setPosition(x, y)
      .setDepth(y - top);
    snowman
      .setVisible(this.on && prop === "snowman")
      .setPosition(x, y)
      .setDepth(y - top);
    if (fire.visible) fire.setTexture(FIRE[Math.floor(time * 9) % FIRE.length]);
    if (!snowman.visible) return;
    const { width, height } = snowman;
    const tall = Math.ceil(Math.min(1, 0.15 + this.t / RAISED) * height);
    snowman.setCrop(0, height - tall, width, tall);
  }

  private act(k: number, top: number, time: number) {
    const { name, hop } = GATHERINGS[this.kind];
    const guest = this.guests[k];
    if (this.on) this.face(k, guest, time);
    guest
      .setVisible(true)
      .setTexture(FRAMES[k][Math.floor(time * 4 + k) % 2])
      .setPosition(Math.round(this.x[k]), Math.round(this.y[k] - (this.on ? hop(k, this.t) : 0)))
      .setDepth(this.y[k] - top);
    const ball = this.balls[k].setVisible(false);
    guest.clearTint();
    if (!this.on) return;
    if (name === "fight") this.lob(k, ball, top);
    else if (name === "snowman" && this.t < RAISED && haul(k, this.t) > 0.5)
      ball
        .setVisible(true)
        .setPosition(guest.x, guest.y - guest.height + 2)
        .setDepth(guest.depth + 0.1); // on its head
  }

  /** Dancers turn on the beat, singers face the fire and each snowball team the other; the rest look where they go. */
  private face(k: number, guest: Phaser.GameObjects.Image, time: number) {
    const { name } = GATHERINGS[this.kind];
    if (name === "dance" || (name === "snowman" && this.t > RAISED))
      guest.setFlipX(Math.floor(time * BEAT) % 2 === k % 2);
    else if (name === "campfire") guest.setFlipX(this.x[k] > this.midX);
    else if (name === "fight") guest.setFlipX(k % 2 === 1);
  }

  /** Guest k's snowball to the one across, who is white with snow for a moment. */
  private lob(k: number, ball: Phaser.GameObjects.Image, top: number) {
    const across = k ^ 1;
    if (across >= this.count) return;
    const t = volley(k, this.t) / FLIGHT;
    const y = Phaser.Math.Linear(this.y[k], this.y[across], t);
    ball
      .setVisible(t < 1)
      .setPosition(
        Math.round(Phaser.Math.Linear(this.x[k], this.x[across], t)),
        Math.round(y - CHEST - Math.sin(Math.min(1, t) * Math.PI) * ARC),
      )
      .setDepth(y - top + 1);
    const landed = volley(across, this.t) - FLIGHT;
    if (landed > 0 && landed < SPLASH) this.guests[k].setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
  }

  /** A note rises beside the middle; nobody sings while they throw snowballs. */
  private sing(top: number, time: number) {
    const t = (time / NOTE) % 1;
    this.note
      .setVisible(this.on && GATHERINGS[this.kind].name !== "fight")
      .setPosition(
        Math.round(this.midX + Math.sin(Math.floor(time / NOTE) * 2.4) * WIDE),
        Math.round(this.midY - 18 - t * 20),
      )
      .setAlpha(1 - t)
      .setDepth(this.midY - top + WIDE);
  }
}
