import Phaser from "phaser";
import { t } from "../lang";
import baker from "./bosses/baker.webp";
import carousel from "./bosses/carousel.webp";
import choir from "./bosses/choir.webp";
import colonel from "./bosses/colonel.webp";
import fir from "./bosses/grumpyfir.webp";
import frost from "./bosses/frost.webp";
import general from "./bosses/general.webp";
import king from "./bosses/king.webp";
import yeti from "./bosses/yeti.webp";
import { STYLE } from "./sleepy";

const ART = {
  "Grumpy General": general,
  Choirmaster: choir,
  "Grumpy Fir": fir,
  "Frost Grump": frost,
  "Grumpy Carousel": carousel,
  "Grumpy Yeti": yeti,
  "Grumpy Baker": baker,
  "Clockwork Colonel": colonel,
  "Humbug King": king,
};
export const ENTRANCE = 1.7; // s the night holds still while a boss comes in: nothing under the band can hurt him
const BAND = 64; // px tall
const IN = 260; // ms his picture slides in
const SLAM = 180; // ms his name falls onto the band
const OUT = 200; // ms both leave, done before the night runs on
const SIDE = 8; // px between his picture and his name, and to the view's edges
const STREAKS = 7;

export function loadBosses(scene: Phaser.Scene) {
  for (const [name, url] of Object.entries(ART))
    if (!scene.textures.exists(name)) scene.load.image(name, url);
}

/** A boss comes in: a dark band opens across the held night, his picture slides onto it and his name slams down beside it. */
export function enter(scene: Phaser.Scene, name: string) {
  const { width, height } = scene.scale;
  const add = scene.add;
  const band = add.rectangle(0, 0, width, BAND, 0x0b1118, 0.92).setOrigin(0, 0.5).setStrokeStyle(2, 0xc8423b);
  const who = add.image(0, BAND / 2, name).setOrigin(0.5, 1);
  const called = add.text(0, 0, t(name).toUpperCase(), { ...STYLE, fontSize: "16px", color: "#fde68a" });
  const room = width - who.width - 3 * SIDE;
  if (called.width > room) called.setFontSize(8); // an upright phone
  called.setOrigin(0.5).setStroke("#0b1118", 4);
  const left = Math.round((width - who.width - SIDE - called.width) / 2);
  const at = left + who.width / 2;
  const streaks = Array.from({ length: STREAKS }, (_, k) =>
    add.rectangle(0, (k - (STREAKS - 1) / 2) * 8, 40 + ((k * 29) % 50), 1, k % 2 ? 0x8a3444 : 0x6d84a8),
  );
  const all = add
    .container(0, Math.round(height / 3), [band, ...streaks, who, called])
    .setScrollFactor(0)
    .setDepth(1e5 + 1);
  called.setX(Math.round(left + who.width + SIDE + called.width / 2)).setAlpha(0);
  const { tweens } = scene;
  tweens.add({ targets: band, scaleY: { from: 0, to: 1 }, duration: 120 });
  streaks.forEach((streak, k) => race(scene, streak, k));
  tweens.add({ targets: who, x: { from: -who.width, to: at }, duration: IN, ease: "Back.easeOut" });
  tweens.add({
    targets: called,
    scale: { from: 5, to: 1 },
    alpha: 1,
    delay: IN,
    duration: SLAM,
    ease: "Quad.easeIn",
  });
  tweens.add({
    targets: who,
    angle: { from: -2, to: 2 },
    delay: IN + SLAM,
    duration: 60,
    yoyo: true,
    repeat: 3,
  });
  tweens.add({
    targets: all,
    x: width,
    alpha: 0,
    delay: ENTRANCE * 1000 - OUT,
    duration: OUT,
    ease: "Quad.easeIn",
    onComplete: () => {
      tweens.killTweensOf(streaks);
      all.destroy();
    },
  });
  return all;
}

function race(scene: Phaser.Scene, streak: Phaser.GameObjects.Rectangle, k: number) {
  scene.tweens.add({
    targets: streak,
    x: { from: scene.scale.width + 60, to: -60 },
    duration: 380 + ((k * 53) % 200),
    delay: k * 60,
    repeat: -1,
  });
}
