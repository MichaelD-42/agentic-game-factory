import Phaser from "phaser";
import { isGerman } from "../lang";
import { helpers, stand } from "./crowd";
import { greet, peeker } from "./cheer";
import { Toss } from "./toss";
import aurora from "./title/aurora.webp";
import cookie from "./title/cookie.webp";
import crowd from "./title/crowd.webp";
import elves from "./title/elves.webp";
import far from "./title/far.webp";
import gifts from "./title/gifts.webp";
import halo from "./title/halo.webp";
import heart from "./title/heart.webp";
import king from "./title/king.webp";
import lantern from "./title/lantern.webp";
import light from "./title/light.webp";
import near from "./title/near.webp";
import sleigh from "./title/sleigh.webp";
import titleDe from "./title/title-de.webp";
import title from "./title/title.webp";
import wichtel from "./title/wichtel.webp";

// The start screen's picture: the cover, in layers that each move on their own. Its art is drawn on a
// 480x270 scene; far and near run on past it, so it fills any window.
const ART = {
  aurora,
  cookie,
  far,
  gifts,
  halo,
  heart,
  lantern,
  light,
  near,
  sleigh,
  title,
  "title-de": titleDe,
};
type Key = keyof typeof ART;
/** Those who move, each picture's frames side by side: as paint/cast.ts paints them. */
const CAST = {
  crowd: [crowd, 96, 104],
  elves: [elves, 100, 110],
  king: [king, 160, 184],
  wichtel: [wichtel, 156, 186],
} as const;
const W = 480;
const H = 270;
const FRIENDS = 237; // px wide, the Wichtel's group
const KING = 395; // the King's middle
const PANEL = 130; // px kept free under the Wichtel on an upright screen, for the entries

export function loadTitle(scene: Phaser.Scene) {
  for (const [key, url] of Object.entries(ART))
    if (!scene.textures.exists(`title-${key}`)) scene.load.image(`title-${key}`, url);
  for (const [key, [url, frameWidth, frameHeight]] of Object.entries(CAST))
    if (!scene.textures.exists(`title-${key}`))
      scene.load.spritesheet(`title-${key}`, url, { frameWidth, frameHeight });
}

export class Title {
  /** Where the entries go: the middle of the free snow, and their lowest edge. */
  x = 0;
  bottom = 0;
  world: Phaser.GameObjects.Container; // the sky, the land, the King and his crowd
  friends: Phaser.GameObjects.Container;
  private name: Phaser.GameObjects.Image;
  readonly wichtel: Phaser.GameObjects.Image; // read by tests
  readonly toss: Toss; // read by tests
  readonly peeker: Phaser.GameObjects.Image; // read by tests

  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const at = (key: Key, x: number, y: number) => scene.add.image(x, y, `title-${key}`).setOrigin(0);
    const add = Phaser.BlendModes.ADD;
    const lights = at("aurora", -240, -7).setBlendMode(add);
    const sled = at("sleigh", -300, 60);
    const ruler = scene.add.image(KING, 43, "title-king", 0).setOrigin(0.5, 0);
    const grumps = stand(scene);
    this.peeker = peeker(scene);
    this.world = scene.add.container(0, 0, [
      at("far", -240, -390),
      lights,
      sled,
      ruler,
      this.peeker,
      at("near", -240, 58),
      ...grumps,
    ]);
    const pool = at("light", 120, 248);
    const glow = at("halo", 168, 115).setBlendMode(add);
    this.wichtel = scene.add.image(87, 87, "title-wichtel", 0).setOrigin(0);
    this.wichtel
      .setInteractive({ useHandCursor: true, pixelPerfect: true })
      .on("pointerdown", () => greet(scene, this.friends, this.wichtel));
    this.friends = scene.add.container(0, 0, [
      pool,
      ...helpers(scene),
      at("gifts", 4, 247),
      this.wichtel,
      at("lantern", 215, 153),
      glow,
    ]);
    this.name = at("title", 0, 0);
    this.sway(lights, { alpha: 0.45, x: -222 }, 5200);
    this.sway(glow, { alpha: 0.6 }, 420);
    this.sway(pool, { alpha: 0.8 }, 420);
    this.rise(ruler);
    this.fly(sled);
    this.toss = new Toss(scene, this.world, this.friends, this.wichtel, grumps);
    this.snow();
  }

  private sway(target: Phaser.GameObjects.Image, to: object, duration: number) {
    this.scene.tweens.add({
      targets: target,
      ...to,
      duration,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });
  }

  /** The King comes up from behind the hill, then breathes, and blinks now and then, or growls. */
  private rise(ruler: Phaser.GameObjects.Image) {
    const { y } = ruler;
    ruler.y = y + 130;
    const up = { targets: ruler, y, duration: 1300, ease: "Back.easeOut" };
    this.scene.tweens.add({ ...up, onComplete: () => this.sway(ruler, { y: y + 3 }, 1700) });
    let turn = 0;
    this.scene.time.addEvent({
      delay: 3700,
      loop: true,
      callback: () => {
        turn = (turn + 1) % 3;
        ruler.setFrame(turn === 0 ? 2 : 1); // every third time he growls
        this.scene.time.delayedCall(turn === 0 ? 700 : 150, () => ruler.setFrame(0));
      },
    });
  }

  private fly(sled: Phaser.GameObjects.Image) {
    const across = { targets: sled, x: 760, duration: 17000, repeat: -1, repeatDelay: 5000 };
    this.scene.tweens.add({ ...across, onUpdate: () => (sled.y = 34 + ((sled.x - 380) / 90) ** 2 * 3) });
  }

  private snow() {
    if (!this.scene.textures.exists("title-flake")) {
      const dot = this.scene.make.graphics({}, false).fillStyle(0xeef4f8).fillRect(0, 0, 1, 1);
      dot.generateTexture("title-flake", 1, 1);
      dot.destroy();
    }
    for (const size of [1, 2, 3])
      this.scene.add.particles(0, 0, "title-flake", {
        x: { min: -60, max: 960 },
        y: -4,
        scale: size,
        speedY: { min: 14 * size, max: 20 * size },
        speedX: { min: 2 * size, max: 8 * size },
        alpha: 0.5 + size * 0.15,
        lifespan: 60000 / size,
        frequency: 260 * size,
        maxAliveParticles: 240,
        advance: 40000,
      });
  }

  layout(w: number, h: number) {
    this.name.setTexture(isGerman() ? "title-title-de" : "title-title");
    if (h > w) this.upright(w, h);
    else this.wide(w, h);
  }

  private wide(w: number, h: number) {
    const x = Math.round((w - W) / 2);
    const y = Math.round((h - H) * 0.6);
    const apart = Math.min(30, Math.round(x / 2)); // a wide window has room between the two sides
    this.world.setPosition(x, y);
    this.friends.setPosition(x - 12 - apart, y);
    this.name.setPosition(x + 14 - apart, Math.round(y * 0.6) + 5);
    this.x = x + 291 - Math.round(apart / 2);
    this.bottom = y + H - 8;
  }

  private upright(w: number, h: number) {
    const low = h - PANEL - H;
    const y = Phaser.Math.Clamp(low - 165, 84, 230);
    this.world.setPosition(Math.round(w * 0.56) - KING, y);
    this.friends.setPosition(Math.round((w - FRIENDS) / 2), low);
    this.name.setPosition(
      Math.round((w - this.name.width) / 2),
      Math.max(38, Math.round((y + 16 - this.name.height) / 2) + 12),
    );
    this.x = Math.round(w / 2);
    this.bottom = h - 8;
  }
}
