import Phaser from "phaser";
import { ALL } from "./company";
import type { Figure } from "./figure";
import type { Night } from "./night";
import { BOUNCE, LASTS } from "./romp";

const JOIN = 0.25; // s an elf's hop to where she plays along takes, and back
const HOP = 14; // px high
/** Where each rides on the giant, px ahead of him and up from his boots: both shoulders, his cap, the present and his mitten. */
const SEATS = [
  [-20, 38],
  [20, 38],
  [2, 73],
  [-34, 46],
  [27, 8],
] as const;
/** Where each pushes the snowball: px behind its near side, and px to the side of him. */
const PUSH = [
  [2, 17],
  [2, -17],
  [6, 32],
  [6, -32],
  [-20, 0],
] as const;
const SEAT = 3; // px she sits over the snow on her sled
const LATE = 0.1; // s each leaps after the one before
const AIR = LASTS[BOUNCE] - ALL * LATE; // s her leap lasts
const HIGH = 62; // px at the top of it
const SCARED = 4; // s they hide from a boss who has just come
const COWER = [15, 9]; // px behind him the first stands, and each next
const ROPE = 0x6b4a2c;

/** Where the elves are when they do more than walk in their row: on little sleds behind his, on the giant, at the snowball, in the
 * air after him, or hidden behind him from a boss. Looks only: their places in the night stay as `Company` has them. */
export class Capers {
  readonly sleds: Phaser.GameObjects.Image[]; // read by tests
  private readonly rope: Phaser.GameObjects.Graphics;
  private readonly scene: Phaser.Scene;
  private readonly figure: Figure;
  private readonly share = new Float32Array(ALL); // 0 in the row, 1 where she plays along
  private readonly dx = new Float32Array(ALL); // px from him to there
  private readonly dy = new Float32Array(ALL);
  private last = 0;
  private met = Infinity; // when the boss came

  constructor(scene: Phaser.Scene, figure: Figure, count: number) {
    this.scene = scene;
    this.figure = figure;
    this.sleds = Array.from({ length: count }, () =>
      scene.add.image(0, 0, "elfsled").setOrigin(0.5, 1).setVisible(false),
    );
    this.rope = scene.add.graphics();
  }

  /** Whether he is on the sled or at a toy, and they with him. */
  busy({ sled, romp }: Night) {
    return sled.riding + romp.left > 0;
  }

  /** Moves `elves`, already placed in their row, (x, y) being where the Wichtel is drawn. */
  draw(n: Night, elves: readonly Phaser.GameObjects.Image[], x: number, y: number, time: number) {
    const top = this.scene.cameras.main.scrollY;
    const dt = Phaser.Math.Clamp(time - this.last, 0, 0.1);
    this.last = time;
    const came = n.general.slot >= 0 && !n.won;
    if (!came) this.met = Infinity;
    else if (this.met === Infinity) this.met = time;
    const hiding = came && time - this.met < SCARED && !this.busy(n);
    elves.forEach((elf, k) => {
      const joins = this.joins(n, k, hiding);
      this.share[k] = Phaser.Math.Clamp(this.share[k] + (joins ? dt : -dt) / JOIN, 0, 1);
      const share = this.share[k];
      if (share > 0) this.shift(n, elf, k, [x, y], top);
      if (hiding && share === 1) elf.setX(elf.x + (Math.floor(time * 16 + k) % 2)); // she trembles
      this.leap(n, elf, k);
    });
    this.train(n, elves, x, y, top);
  }

  /** Whether elf k plays along beside him; sets where, from him. */
  private joins(n: Night, k: number, hiding: boolean) {
    const { romp: r, wichtel: w } = n;
    if (r.giant) {
      const [ahead, up] = SEATS[k];
      this.dx[k] = ahead * w.facing;
      this.dy[k] = -up;
    } else if (r.rolls) {
      const [back, side] = PUSH[k];
      const [cos, sin] = [Math.cos(r.angle), Math.sin(r.angle)];
      this.dx[k] = cos * back - sin * side;
      this.dy[k] = sin * back + cos * side;
    } else if (hiding) {
      const { x, y } = n.horde;
      const away = Math.atan2(w.y - y[n.general.slot], w.x - x[n.general.slot]);
      const far = COWER[0] + COWER[1] * k;
      this.dx[k] = Math.cos(away) * far;
      this.dy[k] = Math.sin(away) * far;
    } else return false;
    return true;
  }

  private shift(
    n: Night,
    elf: Phaser.GameObjects.Image,
    k: number,
    [x, y]: readonly [number, number],
    top: number,
  ) {
    const share = this.share[k];
    const hop = Math.sin(share * Math.PI) * HOP;
    elf.setPosition(
      Math.round(Phaser.Math.Linear(elf.x, x + this.dx[k], share)),
      Math.round(Phaser.Math.Linear(elf.y, y + this.dy[k], share) - hop),
    );
    const { depth } = this.figure.sprite;
    elf.setDepth(n.romp.giant ? depth + 0.3 : elf.y + hop - top + (n.romp.rolls ? 1000 : 0));
  }

  /** In the giant jump each leaps after him in turn, head over heels. */
  private leap({ romp: r }: Night, elf: Phaser.GameObjects.Image, k: number) {
    const t = r.flies ? (LASTS[BOUNCE] - r.left - k * LATE) / AIR : -1;
    const up = t > 0 && t < 1;
    if (!up) {
      if (elf.angle !== 0) elf.setAngle(0).setOrigin(0.5, 1);
      return;
    }
    const middle = elf.height / 2;
    elf
      .setOrigin(0.5, 0.5) // she turns round her middle
      .setAngle(Math.round((t * 360) / 45) * 45 * (Math.cos(r.angle) < 0 ? -1 : 1))
      .setY(elf.y - middle - Math.round(Math.sin(t * Math.PI) * HIGH))
      .setDepth(elf.depth + 1000);
  }

  /** On his sled each sits on one of her own, all on one rope. */
  private train(n: Night, elves: readonly Phaser.GameObjects.Image[], x: number, y: number, top: number) {
    const rides = n.sled.riding > 0;
    this.rope.clear();
    let [fromX, fromY] = [x, y];
    this.sleds.forEach((sled, k) => {
      sled.setVisible(rides);
      if (!rides) return;
      const elf = elves[k];
      sled
        .setPosition(elf.x, elf.y + 1)
        .setFlipX(Math.cos(n.sled.angle) < 0)
        .setDepth(elf.y - top + 999);
      this.rope.fillStyle(ROPE);
      for (let s = 0.2; s < 0.9; s += 0.1)
        this.rope.fillRect(
          Math.round(Phaser.Math.Linear(fromX, elf.x, s)),
          Math.round(Phaser.Math.Linear(fromY, elf.y, s)) - 3,
          1,
          1,
        );
      [fromX, fromY] = [elf.x, elf.y];
      elf.setY(elf.y - SEAT).setDepth(elf.y - top + 1000);
    });
    this.rope.setDepth(y - top + 998);
  }
}
