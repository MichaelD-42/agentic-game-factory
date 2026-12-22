import type Phaser from "phaser";
import { ENGINE, GOOSE, JACK, MAX } from "./horde";
import type { Night } from "./night";
import { LASTS, PUFFS } from "./smoke";
import { play } from "./sound";
import { RATTLE, WHISTLE, popped } from "./visitors";

const LONG = 32; // px of rails one picture shows
const LAID = 40; // pictures: past both edges of the widest view
const HONK = 2.2; // s between two honks of a goose
const HEARD = 200; // px from the Wichtel she is heard
const BLINK = 0.2; // s the rails blink before the train comes
const RINGS = ["smoke-ring-0", "smoke-ring-1", "smoke-ring-2"];
const PIPE = 15; // px above the snow the smoke drifts
const FADES = 1; // s a ring takes to vanish

/** Draws and plays what the visitors bring: a train's rails, the smoking men's rings, and each one's voice. */
export class Callers {
  readonly rails: Phaser.GameObjects.Image[]; // read by tests
  readonly rings: Phaser.GameObjects.Image[]; // read by tests
  private readonly was = new Float32Array(MAX); // each box's and engine's act last frame
  private engine = -1;
  private startX = 0;
  private puffed = 0;
  private honked = 0;

  constructor(scene: Phaser.Scene) {
    this.rails = Array.from({ length: LAID }, () =>
      scene.add
        .image(0, 0, "rails")
        .setDepth(-1e5 + 2)
        .setVisible(false),
    );
    this.rings = Array.from({ length: PUFFS }, () => scene.add.image(0, 0, RINGS[0]).setVisible(false));
  }

  draw(n: Night, time: number, top: number) {
    const stopped = n.asleep || n.won;
    let engine = -1;
    for (let i = 0; i < MAX; i++) {
      if (!n.horde.grumpy(i)) continue;
      if (n.horde.kind[i] === ENGINE) engine = i;
      if (n.horde.kind[i] === GOOSE && !stopped) this.honk(n, i, time);
      if (n.horde.kind[i] === JACK) this.spring(n, i);
    }
    this.lay(n, stopped ? -1 : engine, time);
    this.puff(n, stopped, top);
  }

  /** The rails lie across the whole view from the whistle until the train has gone. */
  private lay({ horde, wichtel: w }: Night, i: number, time: number) {
    if (i >= 0 && i !== this.engine) {
      this.startX = Math.round(horde.x[i]);
      play("whistle", 0, horde.x[i] - w.x);
    }
    this.engine = i;
    const waits = i >= 0 && horde.act[i] < WHISTLE;
    for (let k = 0; k < LAID; k++) {
      const rail = this.rails[k].setVisible(i >= 0);
      if (i < 0) continue;
      rail
        .setPosition(this.startX + Math.sign(horde.vx[i]) * LONG * (k - 2), Math.round(horde.y[i]))
        .setAlpha(waits && Math.floor(time / BLINK) % 2 ? 0.5 : 1);
    }
  }

  private honk({ horde, wichtel: w }: Night, i: number, time: number) {
    const dx = horde.x[i] - w.x;
    if (time - this.honked < HONK || Math.hypot(dx, horde.y[i] - w.y) > HEARD) return;
    this.honked = time;
    play("honk", 0, dx);
  }

  /** The box's rattle, then the spring. */
  private spring({ horde, wichtel: w }: Night, i: number) {
    const act = horde.act[i];
    const dx = horde.x[i] - w.x;
    if (act > 0 && act < RATTLE && this.was[i] === 0) play("rattle", 0, dx);
    if (popped(act) && !popped(this.was[i])) play("boing", 0, dx);
    this.was[i] = act;
  }

  private puff({ smoke, wichtel: w }: Night, stopped: boolean, top: number) {
    if (smoke.puffed > this.puffed) play("puff", 0, smoke.x[smoke.age.indexOf(0)] - w.x || 0);
    this.puffed = smoke.puffed;
    for (let k = 0; k < PUFFS; k++) {
      const left = LASTS - smoke.age[k];
      this.rings[k]
        .setVisible(left > 0 && !stopped)
        .setTexture(RINGS[Math.min(2, Math.floor((3 * smoke.age[k]) / LASTS))])
        .setPosition(Math.round(smoke.x[k]), Math.round(smoke.y[k]) - PIPE)
        .setAlpha(0.8 * Math.min(1, left / FADES))
        .setDepth(smoke.y[k] - top + 1);
    }
  }
}
