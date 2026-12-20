import { GENERAL, GOLDEN, MAX, type Horde } from "./horde";
import { calmBy, type Crumbs } from "./cookies";
import { grant, type Leveling, type Upgrade } from "./gifts";
import { random, type Random } from "./random";
import type { Wichtel } from "./walk";

const RINGS = [110, 230]; // s into the night each great bell appears, at the earliest
const GOLDS = [120]; // and the golden grump walks in: a second sack a night halved the boss's fight (sim, 2026-12-20)
const SPREAD = 30; // s later at most
const LIES = 25; // s a bell waits to be rung
export const FADES = 5; // s before it goes that it blinks
const NEAR = [80, 120]; // px from the Wichtel it appears, in view on any screen
const TOUCH = 14; // px from his feet he rings a bell or opens a sack
const WAVE = 300; // px/s the bell's wave runs
export const REACH = 360; // px it runs: past the view's corners
const HAULS = [0.7, 0.95]; // a sack holds one upgrade on 70 % of its openings, three on 25 %, five on 5 %

/** One upgrade out of a sack, and the tier it reached. */
export type Prize = { upgrade: Upgrade; tier: number };

/** The part of a night finds read and change; `Night` fits it, without finds.ts importing night.ts back. */
type Finding = Leveling & {
  wichtel: Wichtel;
  horde: Horde;
  dropped: Crumbs;
  clock: number;
  ring: number;
  cocoa: number;
  mugs: number;
};

/** What a lucky player finds in the snow until the boss wakes: the great bell, whose wave calms every grump it reaches, and
 * Santa's lost sack, carried by a golden grump. */
export class Finds {
  bellX = 0;
  bellY = 0;
  bellFor = 0; // s the bell still lies there; 0 while none does
  rung = 0; // bells rung this night
  wave = Infinity; // px the last bell's wave has run
  sackX = 0;
  sackY = 0;
  sack = false; // a sack lies in the snow
  opened = 0; // sacks opened this night
  readonly prizes: Prize[] = []; // what the sack just opened held: the night waits until they are seen
  golden = -1; // the slot of the golden grump about
  private bells = 0;
  private golds = 0;
  private bellAt: number;
  private goldAt: number;
  private readonly rand: Random; // its own, so a find never changes which cards the night deals

  constructor(seed: number) {
    this.rand = random(seed ^ 0x5ac4);
    this.bellAt = this.due(RINGS[0]);
    this.goldAt = this.due(GOLDS[0]);
  }

  private due(at: number | undefined) {
    return at === undefined ? Infinity : at + this.rand() * SPREAD;
  }

  /** One step; returns the grumps the bell's wave calmed. */
  step(n: Finding, boss: boolean, dt: number) {
    if (!boss) this.arrive(n);
    this.carried(n.horde);
    this.bellFor = Math.max(0, this.bellFor - dt);
    if (this.bellFor > 0 && near(n.wichtel, this.bellX, this.bellY)) {
      this.bellFor = this.wave = 0;
      this.rung++;
    }
    if (this.sack && near(n.wichtel, this.sackX, this.sackY)) this.open(n);
    return this.wave < REACH ? this.run(n, dt) : 0;
  }

  private arrive(n: Finding) {
    if (n.clock >= this.bellAt) {
      this.bellAt = this.due(RINGS[++this.bells]);
      const angle = this.rand() * Math.PI * 2;
      const d = NEAR[0] + this.rand() * (NEAR[1] - NEAR[0]);
      this.bellX = n.wichtel.x + Math.cos(angle) * d;
      this.bellY = n.wichtel.y + Math.sin(angle) * d;
      this.bellFor = LIES;
    }
    if (n.clock < this.goldAt || this.golden >= 0) return;
    this.golden = n.horde.spawn(n.wichtel.x, n.wichtel.y, n.ring, this.rand, GOLDEN);
    if (this.golden >= 0) this.goldAt = this.due(GOLDS[++this.golds]); // a full pool: he comes on a later step
  }

  /** The golden grump, calmed, leaves his sack where he stood. */
  private carried(horde: Horde) {
    if (this.golden < 0 || horde.grumpy(this.golden)) return;
    this.sackX = horde.x[this.golden];
    this.sackY = horde.y[this.golden];
    this.sack = true;
    this.golden = -1;
  }

  private open(n: Finding) {
    const luck = this.rand();
    const count = luck < HAULS[0] ? 1 : luck < HAULS[1] ? 3 : 5;
    for (let k = 0; k < count; k++) {
      const upgrade = grant(n, this.rand);
      if (upgrade === "cocoa") n.cocoa = Math.min(n.cocoa + 1, n.mugs);
      this.prizes.push({ upgrade, tier: upgrade === "cocoa" ? 0 : n.tiers[upgrade] });
    }
    this.sack = false;
    this.opened++;
  }

  /** The wave from the bell: every grump it passes but the boss smiles. */
  private run({ horde, dropped }: Finding, dt: number) {
    this.wave += WAVE * dt;
    let calmed = 0;
    for (let i = 0; i < MAX; i++)
      if (
        horde.grumpy(i) &&
        horde.kind[i] !== GENERAL &&
        Math.hypot(horde.x[i] - this.bellX, horde.y[i] - this.bellY) < this.wave
      )
        calmed += calmBy(horde, dropped, i, horde.grump[i]);
    return calmed;
  }
}

const near = (w: Wichtel, x: number, y: number) => Math.hypot(w.x - x, w.y - y) < TOUCH;
