import Phaser from "phaser";
import { AINO, EETU, LUMI, PIPARI, TAHTI } from "./company";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { play } from "./sound";

const TURN = 7; // s they throw snowballs while he stands, then as long each at her own habit, and round again
const BEAT = 0.3; // s a quarter of Eetu's tune lasts
const TUNE = [2, 2, 2, -1, 2, 2, 2, -1, 2, 3, 0, 1, 2]; // Jingle Bells, a quarter each: steps up the scale, -1 a rest
const COOKIES = 3; // Pipari juggles
const FALL = 1.8; // s a snowflake takes down to Aino
const BLOOM = 5; // s Lumi's frost flower takes to open
const HEAD = 26; // px over her boots
const PITY = 0.9; // s a heart takes from her to him
const TOSS = 1.3; // s a hat is in the air
const HIGH = 46; // px it goes up
const HATS = ["aino", "eetu", "lumi", "pipari", "tahti"].map((who) => [
  `${who}-hat`,
  `${who}-bare`,
  `${who}-up`,
]);

/** What the elves do by themselves, looks only: a habit each while he stands, a heart when he loses a mug, a high five at a delivery,
 * and their hats in the air when the boss smiles. */
export class Habits {
  readonly props: Phaser.GameObjects.Image[]; // one an elf, read by tests
  readonly hearts: Phaser.GameObjects.Image[]; // read by tests
  readonly hats: Phaser.GameObjects.Image[]; // read by tests
  private readonly cookies: Phaser.GameObjects.Image[];
  private readonly steam: Phaser.GameObjects.Image;
  private readonly juice: Juice;
  private cocoa = 0; // on the last frame
  private sorry = -Infinity; // when he last lost a mug
  private clapped = false;
  private won = Infinity; // when the boss smiled
  private note = -1;

  constructor(scene: Phaser.Scene, juice: Juice, count: number) {
    this.juice = juice;
    const pool = (keys: readonly string[]) => keys.map((key) => scene.add.image(0, 0, key).setVisible(false));
    this.props = pool(["flake", "note", "frostflower", "cookie", "mug"].slice(0, count));
    this.hearts = pool(Array.from({ length: count }, () => "heart"));
    this.hats = pool(HATS.slice(0, count).map(([hat]) => hat));
    this.cookies = pool(Array.from({ length: COOKIES }, () => "cookie"));
    this.steam = scene.add.image(0, 0, "smoke").setVisible(false);
    this.props[LUMI]?.setDepth(-1e5 + 2);
  }

  /** Whether each is at her habit after `still` s of standing, not throwing snowballs. */
  own(still: number) {
    return Math.floor(still / TURN) % 2 === 1;
  }

  /** `elves` as they are drawn; (x, y): the Wichtel; `still`: s the row has stood, 0 as it walks. */
  draw(
    n: Night,
    elves: readonly Phaser.GameObjects.Image[],
    [x, y]: readonly [number, number],
    still: number,
    time: number,
  ) {
    const at = !n.won && !n.asleep && n.general.slot < 0 && this.own(still) ? still % TURN : -1;
    this.habits(elves, at, time);
    if (n.cocoa < this.cocoa && !n.asleep) this.sorry = time;
    this.cocoa = n.cocoa;
    this.comfort(elves, x, y, time);
    this.clap(n, elves);
    this.cheer(n, elves, time);
  }

  /** `at`: s into their turn, or -1. */
  private habits(elves: readonly Phaser.GameObjects.Image[], at: number, time: number) {
    const on = at >= 0;
    this.props.forEach((prop, k) => prop.setVisible(on && k !== PIPARI));
    const juggles = on && elves.length > PIPARI;
    for (const cookie of this.cookies) cookie.setVisible(juggles);
    this.steam.setVisible(on && elves.length > TAHTI);
    if (!on) return;
    elves.forEach((elf, k) => {
      if (k === AINO) this.catches(elf, at);
      if (k === EETU) this.rings(elf, at);
      if (k === LUMI)
        this.props[k]
          .setPosition(elf.x, elf.y + 9)
          .setScale(Math.min(1, Math.ceil((at / BLOOM) * 4) / 4))
          .setAlpha(Math.min(1, TURN - at));
      if (k === PIPARI) this.juggles(elf, at);
      if (k === TAHTI) this.sips(elf, at, time);
    });
  }

  /** A snowflake sinks to Aino, who hops as she catches it. */
  private catches(elf: Phaser.GameObjects.Image, at: number) {
    const t = (at % FALL) / FALL;
    if (t > 0.85) elf.setTexture("aino-up").setY(elf.y - 4);
    this.props[AINO].setPosition(
      elf.x + Math.round(Math.sin(at * 4) * 5 * (1 - t)),
      Math.round(elf.y - HEAD - 26 * (1 - t)),
    ).setDepth(elf.depth + 0.5);
  }

  private rings(elf: Phaser.GameObjects.Image, at: number) {
    const beat = Math.floor(at / BEAT);
    const t = (at % BEAT) / BEAT;
    elf.setTexture(beat % 2 ? "eetu-up" : "eetu");
    const sounds = (TUNE[beat] ?? -1) >= 0;
    this.props[EETU].setPosition(elf.x + (beat % 2 ? 9 : -9), Math.round(elf.y - HEAD - 6 - t * 8))
      .setAlpha(sounds ? 1 - t * 0.6 : 0)
      .setDepth(elf.depth + 0.5);
    if (beat !== this.note && sounds) play("jingle", TUNE[beat]);
    this.note = beat;
  }

  private juggles(elf: Phaser.GameObjects.Image, at: number) {
    elf.setTexture(Math.floor(at * 4) % 2 ? "pipari-up" : "pipari");
    this.cookies.forEach((cookie, j) => {
      const t = (at * 0.9 + j / COOKIES) % 1;
      cookie
        .setPosition(
          Math.round(elf.x + Math.cos(t * Math.PI * 2) * 10),
          Math.round(elf.y - HEAD - 10 + Math.sin(t * Math.PI * 2) * 9),
        )
        .setDepth(elf.depth + 0.5);
    });
  }

  private sips(elf: Phaser.GameObjects.Image, at: number, time: number) {
    const up = Math.floor(at) % 2 === 1;
    if (up) elf.setTexture("tahti-blink");
    const y = elf.y - (up ? 9 : 6);
    this.props[TAHTI].setPosition(elf.x + (up ? 6 : 8), y).setDepth(elf.depth + 0.5);
    const rise = (time * 0.7) % 1;
    this.steam
      .setPosition(elf.x + (up ? 6 : 8), Math.round(y - 7 - rise * 10))
      .setAlpha((1 - rise) * 0.7)
      .setDepth(elf.depth + 0.6);
  }

  /** One heart after the other flies from them to him who has just lost a mug. */
  private comfort(elves: readonly Phaser.GameObjects.Image[], x: number, y: number, time: number) {
    this.hearts.forEach((heart, k) => {
      const t = (time - this.sorry - 0.3 - k * 0.12) / PITY;
      heart.setVisible(t > 0 && t < 1);
      if (t <= 0 || t >= 1) return;
      const elf = elves[k];
      heart
        .setPosition(
          Math.round(Phaser.Math.Linear(elf.x, x, t)),
          Math.round(Phaser.Math.Linear(elf.y - 22, y - 28, t) - Math.sin(t * Math.PI) * 12),
        )
        .setDepth(1e5 - 6);
    });
  }

  /** Two and two lean together at a delivery, and sparks fly where their hands meet. */
  private clap({ cheer }: Night, elves: readonly Phaser.GameObjects.Image[]) {
    if (cheer <= 0) this.clapped = false;
    if (cheer <= 0 || cheer > 0.7) return;
    for (let k = 0; k + 1 < elves.length; k += 2) {
      const [a, b] = [elves[k], elves[k + 1]];
      const [mx, my] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
      a.setTexture(HATS[k][2]);
      b.setTexture(HATS[k + 1][2]);
      for (const elf of [a, b])
        elf.setX(Math.round(Phaser.Math.Linear(elf.x, mx + Math.sign(elf.x - mx) * 9, 0.8)));
      if (!this.clapped) this.juice.burst(mx, my - HEAD, 5);
    }
    this.clapped = true;
  }

  /** Up go their hats, and come down again onto their heads. */
  private cheer({ won }: Night, elves: readonly Phaser.GameObjects.Image[], time: number) {
    if (!won) this.won = Infinity;
    else if (this.won === Infinity) this.won = time;
    this.hats.forEach((hat, k) => {
      const t = (time - this.won - k * 0.08) / TOSS;
      const flies = won && t > 0;
      hat.setVisible(flies);
      if (!flies) return;
      const s = t % 1;
      const elf = elves[k].setTexture(HATS[k][1]);
      hat
        .setPosition(elf.x, Math.round(elf.y - HEAD + 2 - Math.sin(s * Math.PI) * HIGH))
        .setAngle(Math.round(s * 4) * 90)
        .setDepth(elf.depth + 0.5);
    });
  }
}
