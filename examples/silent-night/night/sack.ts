import { t } from "../lang";
import Phaser from "phaser";
import { CARDS, label } from "./faces";
import { isEvolution, type Tiers } from "./gifts";
import { play } from "./sound";
import type { NightScene } from "./scene";

const STYLE = { fontFamily: '"Press Start 2P"', fontSize: "8px", align: "center", lineSpacing: 2 };
const W = 88; // px between two prizes: five fit the 480 px view
const ROW = 80; // px between two rows of prizes
const ROLL = 900; // ms gifts roll past before the first prize stops
const NEXT = 450; // ms from one prize to the next
const TICK = 60; // ms a rolling gift shows
const RAYS = 12; // beams of light behind the sack
const DEAF = 300; // ms the sack ignores input, so a key or tap meant for the night cannot skip it
const ROLLING = Object.values(CARDS).map(([icon, scale]) => [icon, scale] as const);

/** Over the paused night: Santa's sack bursts open, gifts roll past and stop one by one on what it held, with light and a
 * fanfare that climbs with each; a key or a tap first stops them all, then goes back to the night. */
export class SackScene extends Phaser.Scene {
  icons: Phaser.GameObjects.Image[] = []; // read by tests
  names: Phaser.GameObjects.Text[] = []; // read by tests
  stopped = 0; // prizes shown so far, read by tests
  private tiers: Phaser.GameObjects.Text[] = [];
  private rays!: Phaser.GameObjects.Container;
  private hint!: Phaser.GameObjects.Text;
  private since = 0; // ms since it opened
  private tick = -1;

  constructor() {
    super("sack");
  }

  private get night() {
    return (this.scene.get("night") as NightScene).night;
  }

  create() {
    const { prizes } = this.night.finds;
    this.stopped = this.since = 0;
    this.tick = -1;
    const dim = this.add.rectangle(0, 0, 1, 1, 0x0b1118, 0.8).setOrigin(0);
    this.rays = this.add.container(
      0,
      0,
      Array.from({ length: RAYS }, (_, k) =>
        this.add
          .triangle(0, 0, 0, 0, 400, -26, 400, 26, k % 2 ? 0xf472b6 : 0xfde68a, 0.16)
          .setOrigin(0)
          .setRotation((k / RAYS) * Math.PI * 2),
      ),
    );
    const title = this.add.text(0, 0, t("Santa's lost sack!"), { ...STYLE, color: "#fde68a" }).setOrigin(0.5);
    const sack = this.add.image(0, 0, "sack").setScale(4);
    this.tweens.add({ targets: sack, angle: { from: -6, to: 6 }, duration: 80, yoyo: true, repeat: -1 });
    this.icons = prizes.map(() => this.add.image(0, 0, "cookie"));
    this.names = prizes.map(() =>
      this.add
        .text(0, 0, "", { ...STYLE, color: "#eef4f8", wordWrap: { width: W - 4, useAdvancedWrap: true } })
        .setOrigin(0.5, 0),
    );
    this.tiers = prizes.map(() => this.add.text(0, 0, "", { ...STYLE, color: "#f472b6" }).setOrigin(0.5, 0));
    this.hint = this.add
      .text(0, 0, t("Enter, or tap"), { ...STYLE, color: "#6d84a8" })
      .setOrigin(0.5)
      .setVisible(false);
    const layout = () => {
      const { width, height } = this.scale;
      const [x, y] = [Math.round(width / 2), Math.round(height / 2)];
      const per = Math.min(5, Math.floor(width / W)); // an upright phone takes two rows
      dim.setSize(width, height);
      title.setPosition(x, y - 100);
      sack.setPosition(x, y - 52);
      this.rays.setPosition(x, y - 46);
      this.hint.setPosition(x, y + 96 + (Math.ceil(prizes.length / per) - 1) * ROW);
      prizes.forEach((_, k) => {
        const row = Math.floor(k / per);
        const inRow = Math.min(per, prizes.length - row * per);
        const px = Math.round(x + ((k % per) - (inRow - 1) / 2) * W);
        const py = y + row * ROW;
        this.icons[k].setPosition(px, py + 14);
        this.names[k].setPosition(px, py + 40);
        this.tiers[k].setPosition(px, py + 64);
      });
    };
    layout();
    this.scale.on("resize", layout);
    this.events.once("shutdown", () => this.scale.off("resize", layout));
    this.time.delayedCall(DEAF, () => {
      this.input.keyboard?.on("keydown", (event: KeyboardEvent) => event.repeat || this.press());
      this.input.on("pointerdown", () => this.press());
    });
  }

  update(_: number, delta: number) {
    const { prizes } = this.night.finds;
    this.since += delta;
    this.rays.rotation += delta * 0.0006;
    while (this.stopped < prizes.length && this.since > ROLL + this.stopped * NEXT) this.stop();
    const tick = Math.floor(this.since / TICK);
    if (tick === this.tick || this.stopped === prizes.length) return;
    this.tick = tick;
    play("choose");
    for (let k = this.stopped; k < prizes.length; k++) {
      const [icon, scale] = ROLLING[(tick * 7 + k * 5) % ROLLING.length];
      this.icons[k].setTexture(icon).setScale(scale).setAlpha(0.6);
    }
  }

  /** The next gift stops on its prize. */
  private stop() {
    const { prizes } = this.night.finds;
    const k = this.stopped++;
    const { upgrade, tier } = prizes[k];
    const [icon, scale, name] = CARDS[upgrade];
    this.icons[k].setTexture(icon).setAlpha(1);
    this.tweens.add({
      targets: this.icons[k],
      scale: { from: scale * 2, to: scale },
      duration: 250,
      ease: "Back.easeOut",
    });
    this.names[k].setText(t(name)).setColor(isEvolution(upgrade) ? "#fde68a" : "#eef4f8");
    const before = { ...this.night.tiers, [upgrade]: tier - 1 } as Tiers; // the card it would have been
    this.tiers[k].setText(label(upgrade, before));
    play("chain", k);
    if (this.stopped < prizes.length) return;
    this.hint.setVisible(true);
    if (prizes.length > 1 || isEvolution(upgrade)) play("evolve");
  }

  private press() {
    const { prizes } = this.night.finds;
    if (this.stopped < prizes.length) {
      while (this.stopped < prizes.length) this.stop();
      return;
    }
    if (prizes.length === 0) return; // taken already this frame
    const { upgrade } = prizes[0];
    const big = prizes.length > 1 || prizes.some((p) => isEvolution(p.upgrade));
    prizes.length = 0;
    (this.scene.get("night") as NightScene).joy(CARDS[upgrade][0], big);
    this.scene.resume("night");
    this.scene.stop();
  }
}
