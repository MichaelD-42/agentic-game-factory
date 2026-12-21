import Phaser from "phaser";
import { isGerman } from "../lang";
import { greet, peeker } from "./cheer";
import aurora from "./title/aurora.webp";
import cookie from "./title/cookie.webp";
import crowdBack from "./title/crowd-back.webp";
import crowdFront from "./title/crowd-front.webp";
import crowdMiddle from "./title/crowd-middle.webp";
import elves from "./title/elves.webp";
import far from "./title/far.webp";
import halo from "./title/halo.webp";
import heart from "./title/heart.webp";
import kingBlink from "./title/king-blink.webp";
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
  "crowd-back": crowdBack,
  "crowd-front": crowdFront,
  "crowd-middle": crowdMiddle,
  elves,
  far,
  halo,
  heart,
  "king-blink": kingBlink,
  king,
  lantern,
  light,
  near,
  sleigh,
  title,
  "title-de": titleDe,
  wichtel,
};
type Key = keyof typeof ART;
const W = 480;
const H = 270;
const FRIENDS = 237; // px wide, the Wichtel's group
const KING = 395; // the King's middle
const PANEL = 130; // px kept free under the Wichtel on an upright screen, for the entries
const THROW = 2600; // ms between two cookies
const FLIGHT = 800;

export function loadTitle(scene: Phaser.Scene) {
  for (const [key, url] of Object.entries(ART))
    if (!scene.textures.exists(`title-${key}`)) scene.load.image(`title-${key}`, url);
}

export class Title {
  /** Where the entries go: the middle of the free snow, and their lowest edge. */
  x = 0;
  bottom = 0;
  world: Phaser.GameObjects.Container; // the sky, the land, the King and his crowd
  friends: Phaser.GameObjects.Container;
  private name: Phaser.GameObjects.Image;
  readonly wichtel: Phaser.GameObjects.Image; // read by tests
  readonly peeker: Phaser.GameObjects.Image; // read by tests

  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const at = (key: Key, x: number, y: number) => scene.add.image(x, y, `title-${key}`).setOrigin(0);
    const add = Phaser.BlendModes.ADD;
    const lights = at("aurora", -240, -7).setBlendMode(add);
    const sled = at("sleigh", -300, 60);
    const ruler = at("king", 325, 62);
    const crowd = [at("crowd-back", 345, 184), at("crowd-middle", 354, 192), at("crowd-front", 355, 204)];
    this.peeker = peeker(scene);
    this.world = scene.add.container(0, 0, [
      at("far", -240, -390),
      lights,
      sled,
      ruler,
      this.peeker,
      at("near", -240, 58),
      ...crowd,
    ]);
    const pool = at("light", 120, 248);
    const helpers = at("elves", 4, 182);
    const glow = at("halo", 168, 115).setBlendMode(add);
    this.wichtel = at("wichtel", 108, 107);
    this.wichtel
      .setInteractive({ useHandCursor: true, pixelPerfect: true })
      .on("pointerdown", () => greet(scene, this.friends, this.wichtel));
    this.friends = scene.add.container(0, 0, [pool, helpers, this.wichtel, at("lantern", 215, 153), glow]);
    this.name = at("title", 0, 0);
    this.sway(lights, { alpha: 0.45, x: -222 }, 5200);
    this.sway(glow, { alpha: 0.6 }, 420);
    this.sway(pool, { alpha: 0.8 }, 420);
    this.sway(helpers, { y: 180 }, 520);
    crowd.forEach((row, i) => this.sway(row, { y: row.y + 2 }, 430 + i * 90));
    this.rise(ruler);
    this.fly(sled);
    this.toss(crowd[0]);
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

  /** The King comes up from behind the hill, then breathes, and blinks now and then. */
  private rise(ruler: Phaser.GameObjects.Image) {
    const { y } = ruler;
    ruler.y = y + 130;
    const up = { targets: ruler, y, duration: 1300, ease: "Back.easeOut" };
    this.scene.tweens.add({ ...up, onComplete: () => this.sway(ruler, { y: y + 3 }, 1700) });
    this.scene.time.addEvent({
      delay: 3700,
      loop: true,
      callback: () => {
        ruler.setTexture("title-king-blink");
        this.scene.time.delayedCall(150, () => ruler.setTexture("title-king"));
      },
    });
  }

  private fly(sled: Phaser.GameObjects.Image) {
    const across = { targets: sled, x: 760, duration: 17000, repeat: -1, repeatDelay: 5000 };
    this.scene.tweens.add({ ...across, onUpdate: () => (sled.y = 34 + ((sled.x - 380) / 90) ** 2 * 3) });
  }

  /** A cookie from the Wichtel's hand into the crowd, over and over; where it lands a heart goes up. */
  private toss(row: Phaser.GameObjects.Image) {
    const cookie = this.scene.add.image(0, 0, "title-cookie").setVisible(false);
    const heart = this.scene.add.image(0, 0, "title-heart").setVisible(false);
    this.world.addAt(cookie, this.world.getIndex(row));
    this.world.add(heart);
    const flight = { t: 0 };
    const from = { x: 0, y: 0 };
    const to = { x: 0, y: 200 };
    this.scene.tweens.add({
      targets: flight,
      t: 1,
      duration: FLIGHT,
      delay: THROW,
      repeat: -1,
      repeatDelay: THROW - FLIGHT,
      onStart: () => this.aim(from, to),
      onRepeat: () => {
        this.aim(from, to);
        cookie.setVisible(false);
      },
      onUpdate: () => {
        const { t } = flight;
        cookie.setVisible(t > 0 && t < 1).setAngle(t * 540);
        cookie.setPosition(
          from.x + (to.x - from.x) * t,
          from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * 45,
        );
        if (t === 1 && !heart.visible) this.float(heart, to.x, to.y);
      },
    });
  }

  private aim(from: { x: number; y: number }, to: { x: number }) {
    from.x = this.friends.x - this.world.x + 226;
    from.y = this.friends.y - this.world.y + 160;
    to.x = Phaser.Math.Between(360, 440);
  }

  private float(heart: Phaser.GameObjects.Image, x: number, y: number) {
    heart.setPosition(x, y).setVisible(true).setAlpha(1);
    const up = { targets: heart, y: y - 34, alpha: 0, duration: 1100, ease: "Sine.easeOut" };
    this.scene.tweens.add({ ...up, onComplete: () => heart.setVisible(false) });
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
