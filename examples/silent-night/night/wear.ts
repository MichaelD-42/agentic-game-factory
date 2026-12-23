import type Phaser from "phaser";

/** What he can wear beside his cap, by name as the hut shows it; the first is nothing. */
export const WEARS = ["just the cap", "scarf", "earmuffs", "antlers"];

const VIEWS = ["side", "front", "back"];

/** What he wears, over his picture in every scene that shows him awake: it goes where he goes. */
export class Wear {
  readonly image: Phaser.GameObjects.Image; // read by tests
  private keys: string[] = [];
  private giants: string[] = []; // for the giant

  constructor(scene: Phaser.Scene, kind: number) {
    this.image = scene.add.image(0, 0, "wear-scarf-side").setOrigin(0.5, 1);
    this.pick(kind);
  }

  pick(kind: number) {
    this.keys = kind > 0 ? VIEWS.map((view) => `wear-${WEARS[kind]}-${view}`) : [];
    this.giants = this.keys.map((key) => key.replace("wear-", "wear-giant-"));
    this.image.setVisible(false);
  }

  /** After `sprite`, his picture, is placed. */
  draw(sprite: Phaser.GameObjects.Image) {
    if (this.keys.length === 0) return;
    const { key } = sprite.texture;
    const giant = key.startsWith("wichtel-giant");
    const view = key.includes("-front-") ? 1 : key.includes("-back-") ? 2 : 0;
    const bent = key.endsWith("-carry") ? (giant ? 2.5 : 1) : 0; // his head a px lower, and from the side two further ahead
    this.image
      .setTexture((giant ? this.giants : this.keys)[view])
      .setVisible(sprite.visible)
      .setPosition(sprite.x + (view === 0 ? (sprite.flipX ? -2 : 2) * bent : 0), sprite.y + Math.floor(bent))
      .setFlipX(sprite.flipX)
      .setScale(sprite.scaleX, sprite.scaleY)
      .setAlpha(sprite.alpha)
      .setDepth(sprite.depth + 0.2);
  }
}
