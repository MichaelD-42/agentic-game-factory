import type Phaser from "phaser";
import { t } from "../lang";
import { Filling } from "./filling";
import { hang } from "./hud";
import type { Night } from "./night";
import { BATH, COUNTER, POUR, pours } from "./sauna";
import { STYLE } from "./sleepy";
import { play } from "./sound";

/** The sauna and the cocoa stand: their pictures, px it stands behind where he does, px from its middle and its foot
 * to its pipe or kettle, px above its foot the sign hangs, what the sign says, and how it sounds as he arrives. */
const SAUNA = {
  keys: ["sauna"],
  behind: 4,
  pipe: [9, 57],
  over: 66,
  says: "Sauna: +1 mug",
  sound: "hiss",
} as const;
const COCOA = {
  keys: ["cocoa-0", "cocoa-1"],
  behind: COUNTER / 2, // the ring lies before the counter, whole
  pipe: [19, 37],
  over: 92,
  says: "Cocoa: +1 mug",
  sound: "gift",
} as const;
const PUFFS = 5;
const RISE = 22; // px a puff climbs
const RATE = 0.5; // puff cycles a second
const RUSH = 3; // times as fast while he pours water on the stones
const STEAM = 4; // puffs off him after it
const SERVE = 0.5; // s the cocoa stand's grump holds each pose

/** Draws the night's sauna, its smoke, the sign while it would help him, and the steam off him once he has been in. */
export class Bath {
  readonly hut: Phaser.GameObjects.Image; // read by tests
  readonly sign: Phaser.GameObjects.Text; // read by tests
  private readonly puffs: Phaser.GameObjects.Image[];
  private readonly steam: Phaser.GameObjects.Image[];
  readonly ring: Phaser.GameObjects.Image; // where he stands for his cocoa, read by tests
  private readonly bar: Filling;
  private there = false; // whether he was in the bath or the ring on the last frame
  private done = false; // and whether he had had his mug

  constructor(scene: Phaser.Scene) {
    const puff = () => scene.add.image(0, 0, "smoke").setVisible(false);
    this.hut = scene.add.image(0, 0, "sauna").setOrigin(0.5, 1).setVisible(false);
    this.ring = scene.add
      .image(0, 0, "counter")
      .setDepth(-1e5 + 2) // on the snow, under every footprint
      .setVisible(false);
    this.bar = new Filling(scene, "mug");
    this.puffs = Array.from({ length: PUFFS }, puff);
    this.steam = Array.from({ length: STEAM }, puff);
    this.sign = scene.add
      .text(0, 0, t("Sauna: +1 mug"), {
        ...STYLE,
        color: "#fde68a",
        backgroundColor: "#0b1118",
        padding: { x: 3, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(1e5 - 2)
      .setVisible(false);
  }

  /** (wx, wy) is where the Wichtel is drawn this frame. */
  draw(n: Night, wx: number, wy: number, top: number, time: number) {
    const { sauna: s } = n;
    const kind = pours(n.place.ground) ? COCOA : SAUNA;
    const x = Math.round(s.x);
    const y = Math.round(s.y) - kind.behind;
    this.hut
      .setTexture(kind.keys[Math.floor(time / SERVE) % kind.keys.length])
      .setVisible(s.stands)
      .setPosition(x, y)
      .setDepth(y - top);
    this.sign.setText(t(kind.says)).setVisible(s.open(n));
    hang(this.sign, x, y, kind.over + Math.round(Math.sin(time * 4) + 1), top);
    this.ring.setVisible(kind === COCOA && s.open(n)).setPosition(Math.round(s.x), Math.round(s.y));
    this.bar.draw(n.asleep ? 0 : s.held / POUR, wx, wy);
    const there = s.inside + s.held > 0;
    const done = s.used && s.inside === 0;
    if (there && !this.there) play(kind.sound);
    if (done && !this.done) play("cocoa");
    this.there = there;
    this.done = done;
    this.smoke(s, x + kind.pipe[0], y - kind.pipe[1], y - top + 1, time);
    this.warm(s.pink > 0 && !n.asleep ? Math.min(0.8, s.pink / BATH) : 0, wx, wy, wy - top + 2, time);
  }

  /** Smoke from the stove pipe or steam from the kettle at (x, y), more of it while he is there. */
  private smoke(s: Night["sauna"], x: number, y: number, depth: number, time: number) {
    const rate = s.inside + s.held > 0 ? RATE * RUSH : RATE;
    for (let i = 0; i < PUFFS; i++) {
      const rise = (time * rate + i / PUFFS) % 1;
      this.puffs[i]
        .setVisible(s.stands)
        .setPosition(Math.round(x + Math.sin((time + i) * 2) * 3), Math.round(y - rise * RISE))
        .setAlpha(1 - rise)
        .setDepth(depth);
    }
  }

  /** Steam off him at (x, y), `share` of it showing. */
  private warm(share: number, x: number, y: number, depth: number, time: number) {
    for (let i = 0; i < STEAM; i++) {
      const rise = (time * 0.8 + i / STEAM) % 1;
      this.steam[i]
        .setVisible(share > 0)
        .setPosition(Math.round(x + (i - 1.5) * 5 + Math.sin(time * 3 + i)), Math.round(y - 14 - rise * 18))
        .setAlpha((1 - rise) * share)
        .setDepth(depth);
    }
  }
}
