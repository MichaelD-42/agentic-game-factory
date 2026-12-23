import type { Bumped } from "./bump";
import type { Chimney } from "./chimneys";
import type { Crumbs } from "./cookies";
import { CALM, GENERAL, MAX, rooted } from "./horde";
import { random } from "./random";
import { TUMBLE, bend, type Sled } from "./sled";

export const [GIANT, BALL, BOUNCE] = [0, 1, 2];
export const LASTS = [6, 6, 1.5]; // s each plays
const FAR = 110; // px along the way to the hut it stands
const TOUCH = 14; // px from it he starts it
const FRESH = 1; // s after it no grump costs cocoa
const STEPS = 16; // px it moves down off a belt at a time
const STOMP = 30; // px round the giant's feet a grump is bowled over
const SIZE = [8, 34]; // px: the snowball's radius as it starts and at most
const GROWS = 0.06; // px of radius a px of rolling adds
const GAP = 9; // px from him to its near side
const SWING = 6; // radians a second it comes round to where he walks
const HOLDS = 16; // grumps it picks up; it bowls over the rest
const BURST = 26; // px beyond the ball its bursting reaches
const LEAP = 190; // px/s he flies
const TURN = 3; // radians a second he steers it
const HIGH = 84; // px at the top of it
const THUMP = 84; // px round his landing every grump is bowled over

type Romping = Bumped & {
  chimney: Chimney;
  dropped: Crumbs;
  pacified: number;
  place: { belt: (x: number, y: number) => number };
  sled: Sled;
};

/** The night's three toys, one on the way to every hut after the first, in an order of its own each night: a cocoa that makes
 * him a giant, a snowball that picks up the grumps it rolls over, and a present to bounce off. While one plays nothing costs
 * him a mug, and no toy touches a boss. */
export class Romp {
  x = 0;
  y = 0;
  kind = GIANT; // of the toy that stands, or plays
  stands = false;
  left = 0; // s left of its play
  after = 0; // s left he is safe once it is over: he does not blink, or his landing would hide him
  angle = 0; // radians: where the ball lies from him, or he flies
  size = SIZE[0]; // px: the ball's radius
  rolled = 0; // radians it has turned
  held = 0; // grumps in it
  ballX = 0;
  ballY = 0;
  landings = 0; // thumps this night, a burst ball's among them: read by the scene
  readonly stuck = new Int16Array(HOLDS); // their slots
  private readonly at = new Float32Array(HOLDS); // radians round the ball each stuck at, less what it had turned
  private readonly order: number[];
  private ways = 0; // deliveries made when the last one was put out: none on the way to the first hut

  constructor(seed: number) {
    const rand = random(seed);
    this.order = [GIANT, BALL, BOUNCE]
      .map((kind) => ({ kind, at: rand() }))
      .sort((a, b) => a.at - b.at)
      .map(({ kind }) => kind);
  }

  get giant() {
    return this.left > 0 && this.kind === GIANT;
  }

  get rolls() {
    return this.left > 0 && this.kind === BALL;
  }

  get flies() {
    return this.left > 0 && this.kind === BOUNCE;
  }

  /** px he is above the snow. */
  get up() {
    return this.flies ? Math.sin((this.left / LASTS[BOUNCE]) * Math.PI) * HIGH : 0;
  }

  /** The angle round the ball grump k of it sticks out at. */
  spoke(k: number) {
    return this.at[k] + this.rolled;
  }

  step(n: Romping, dt: number) {
    const { wichtel: w, chimney: c } = n;
    if (c.delivered > this.ways) {
      this.stands = false;
      if (c.carrying) this.place(n);
    }
    const free = this.left === 0 && n.sled.riding === 0;
    if (this.stands && free && Math.hypot(w.x - this.x, w.y - this.y) < TOUCH) this.start(n);
    this.after = Math.max(0, this.after - dt);
    if (this.left === 0) return;
    this.after = FRESH;
    this.left = Math.max(0, this.left - dt);
    n.safe = FRESH;
    n.shoveX = n.shoveY = 0;
    if (this.kind === GIANT) this.bowl(n, w.x, w.y, STOMP);
    else if (this.kind === BALL) this.roll(n, dt);
    else this.fly(n, dt);
  }

  private place({ wichtel: w, chimney: c, place }: Romping) {
    const d = Math.hypot(c.x - w.x, c.y - w.y) || 1;
    this.x = w.x + ((c.x - w.x) / d) * FAR;
    this.y = w.y + ((c.y - w.y) / d) * FAR;
    while (place.belt(this.x, this.y) !== 0) this.y += STEPS;
    this.stands = true;
    this.ways = c.delivered;
    this.kind = this.order[(c.delivered - 1) % this.order.length];
  }

  private start({ wichtel: w, chimney: c }: Romping) {
    this.stands = false;
    this.left = LASTS[this.kind];
    this.angle = Math.atan2(c.goalY - w.y, c.goalX - w.x);
    this.size = SIZE[0];
    this.rolled = this.held = 0;
  }

  /** Bowls over every grump but a boss within `reach` of (x, y), edge to edge. */
  private bowl(n: Romping, x: number, y: number, reach: number) {
    const { horde } = n;
    for (let i = 0; i < MAX; i++)
      if (this.touches(n, i) && Math.hypot(horde.x[i] - x, horde.y[i] - y) < reach + horde.radius(i))
        n.sled.bowl(n, i);
  }

  private touches({ horde }: Romping, i: number) {
    return horde.grumpy(i) && horde.kind[i] !== GENERAL;
  }

  /** The ball lies ahead of him, grows by how far it rolls, and carries round whoever sticks in it. */
  private roll(n: Romping, dt: number) {
    const { wichtel: w, horde } = n;
    this.angle = bend(this.angle, w, SWING * dt);
    const way = Math.hypot(w.x - w.prevX, w.y - w.prevY);
    this.size = Math.min(SIZE[1], this.size + way * GROWS);
    this.rolled += ((Math.cos(this.angle) < 0 ? -1 : 1) * way) / this.size;
    this.ballX = w.x + Math.cos(this.angle) * (this.size + GAP);
    this.ballY = w.y + Math.sin(this.angle) * (this.size + GAP);
    for (let i = 0; i < MAX; i++) {
      const gap = Math.hypot(horde.x[i] - this.ballX, horde.y[i] - this.ballY);
      if (this.touches(n, i) && gap < this.size + horde.radius(i)) this.catch(n, i);
    }
    for (let k = 0; k < this.held; k++) {
      const i = this.stuck[k];
      horde.x[i] = this.ballX + Math.cos(this.spoke(k)) * this.size;
      horde.y[i] = this.ballY + Math.sin(this.spoke(k)) * this.size;
      horde.calm[i] = CALM; // or it waddles off and is gone
    }
    if (this.left === 0) this.burst(n);
  }

  /** Grump i sticks in the ball, on the side it touched; one that falls apart, stands rooted or finds it full is bowled over. */
  private catch(n: Romping, i: number) {
    const { horde } = n;
    n.sled.bowl(n, i);
    if (this.held === HOLDS || horde.calm[i] === 0 || rooted(horde.kind[i])) return;
    n.sled.tumbles[i] = 0;
    this.at[this.held] = Math.atan2(horde.y[i] - this.ballY, horde.x[i] - this.ballX) - this.rolled;
    this.stuck[this.held++] = i;
  }

  private burst(n: Romping) {
    for (let k = 0; k < this.held; k++) n.sled.tumbles[this.stuck[k]] = TUMBLE;
    this.held = 0;
    this.landings++;
    this.bowl(n, this.ballX, this.ballY, this.size + BURST);
  }

  private fly(n: Romping, dt: number) {
    const { wichtel: w } = n;
    this.angle = bend(this.angle, w, TURN * dt);
    w.x = w.prevX + Math.cos(this.angle) * LEAP * dt; // in place of his walk
    w.y = w.prevY + Math.sin(this.angle) * LEAP * dt;
    w.facing = Math.cos(this.angle) < 0 ? -1 : 1;
    if (this.left > 0) return;
    this.landings++;
    this.bowl(n, w.x, w.y, THUMP);
  }
}
