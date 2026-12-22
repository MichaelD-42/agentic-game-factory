import type Phaser from "phaser";

type Actor = Phaser.GameObjects.Image;
type Mote = {
  image: Actor;
  born: number;
  life: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
};

const MOTES = 70;
const GLITTER = [0xf472b6, 0xeef4f8, 0xfde68a];
const SMOKE = 700; // ms between two puffs
const CHIMNEY = [9, 36] as const; // px from the hut's middle and foot to its chimney's top
const SWAY = [0, 1, 0, 0, 2, 0]; // a fir's frames in the wind, 500 ms each
const HOP = [2600, 260] as const; // ms from one of the robin's hops to the next, and how long one takes

/** The small life of a story's stage: smoke from the hut, firs in the wind, a robin, and the hearts and glitter a beat sends up. It
 * runs off the clock, so a beat skipped half-way leaves nothing behind but what `clear` takes. */
export class Life {
  private readonly scene: Phaser.Scene;
  private readonly motes: Mote[];
  private readonly firs: Actor[] = [];
  private hut?: Actor;
  private bird?: Actor;
  private perch = [0, 0];
  private fled = 0; // when the robin took off; 0 while it sits
  private next = 0;
  private puffed = 0;

  constructor(scene: Phaser.Scene, stage: Phaser.GameObjects.Container) {
    this.scene = scene;
    const air = scene.add.container(0, 0); // over every actor
    stage.add(air);
    this.motes = Array.from({ length: MOTES }, () => {
      const image = scene.add.image(0, 0, "spark").setVisible(false);
      air.add(image);
      return { image, born: 0, life: 0, x: 0, y: 0, vx: 0, vy: 0, g: 0 };
    });
  }

  /** Has `fir` move in the wind. */
  wind(fir: Actor) {
    this.firs.push(fir);
  }

  /** Smoke rises from `hut` while it shows. */
  smokes(hut: Actor) {
    this.hut = hut;
  }

  /** `bird` is the robin, sitting at (x, y) from now on. */
  robin(bird: Actor, x: number, y: number) {
    this.bird = bird.setVisible(true).setPosition(x, y);
    this.perch = [x, y];
    this.fled = 0;
  }

  /** The robin flies off to the left. */
  scare() {
    if (this.fled === 0) this.fled = this.scene.time.now;
  }

  /** Takes every heart and spark away: a new beat begins. */
  clear() {
    for (const mote of this.motes) mote.life = 0;
    this.bird?.setVisible(false);
  }

  /** `count` hearts rise from (x, y). */
  hearts(x: number, y: number, count = 3) {
    for (let k = 0; k < count; k++)
      this.send("heart", [x + (k - (count - 1) / 2) * 9, y - (k % 2) * 5], [(k - 1) * 3, -16 - k * 3], 1300);
  }

  /** Glitter bursts round (x, y), `speed` px/s at most. */
  burst(x: number, y: number, count = 14, speed = 60) {
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      const v = speed * (k % 2 ? 1 : 0.6);
      this.send("spark", [x, y], [Math.cos(a) * v, Math.sin(a) * v], 800, 40).setTint(GLITTER[k % 3]);
    }
  }

  /** Snow thrown up to both sides of a foot or a present that lands at (x, y). */
  thump(x: number, y: number) {
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++)
        this.send("spark", [x + s * 8, y - 1], [s * (14 + k * 10), -16 - k * 6], 450, 90);
  }

  /** One spark hanging in the air at (x, y): a trail's. */
  trail(x: number, y: number) {
    this.send("spark", [x, y], [0, 8], 900).setTint(GLITTER[Math.floor(this.scene.time.now / 60) % 3]);
  }

  draw(now: number) {
    for (const { image, born, life, x, y, vx, vy, g } of this.motes) {
      const t = (now - born) / 1000;
      const left = life - (now - born);
      image.setVisible(left > 0);
      if (left <= 0) continue;
      image
        .setPosition(Math.round(x + vx * t), Math.round(y + vy * t + (g * t * t) / 2))
        .setAlpha(Math.min(1, left / 400));
    }
    this.firs.forEach((fir, k) => {
      const at = SWAY[Math.floor(now / 500 + k * 2) % SWAY.length];
      const key = fir.texture.key.split("~")[0];
      fir.setTexture(at ? `${key}~${at}` : key);
    });
    if (this.hut?.visible && now > this.next) this.smoke(this.hut, now);
    if (this.bird?.visible) this.flit(this.bird, now);
  }

  private smoke({ x, y }: Actor, now: number) {
    this.next = now + SMOKE;
    this.send("smoke", [x + CHIMNEY[0], y - CHIMNEY[1]], [this.puffed++ % 2 ? 3 : -1, -9], 2400);
  }

  private flit(bird: Actor, now: number) {
    const [x, y] = this.perch;
    if (this.fled > 0) {
      const t = (now - this.fled) / 1000;
      bird
        .setTexture(Math.floor(now / 80) % 2 ? "robin-hop" : "robin")
        .setFlipX(true)
        .setPosition(Math.round(x - t * 110), Math.round(y - t * 55))
        .setVisible(t < 1.6);
      return;
    }
    const t = (now % HOP[0]) / HOP[1];
    const side = Math.floor(now / HOP[0]) % 2; // there and back
    const along = side ? 1 - Math.min(1, t) : Math.min(1, t);
    bird
      .setTexture(t < 1 ? "robin-hop" : "robin")
      .setFlipX(side === 1)
      .setPosition(Math.round(x + along * 7), y - Math.round(t < 1 ? Math.sin(t * Math.PI) * 4 : 0));
  }

  private send(
    key: string,
    [x, y]: readonly [number, number],
    [vx, vy]: readonly [number, number],
    life: number,
    g = 0,
  ) {
    const born = this.scene.time.now;
    let mote = this.motes[0];
    for (const other of this.motes) if (other.born + other.life < mote.born + mote.life) mote = other;
    Object.assign(mote, { born, life, x, y, vx, vy, g });
    return mote.image.setTexture(key).clearTint();
  }
}
