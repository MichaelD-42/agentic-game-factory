import Phaser from "phaser";
import { t } from "../lang";
import { STYLE } from "./sleepy";

export const RADIUS = 16; // px the thumb drags from where it landed for full speed

/** Arrow keys, WASD and a floating touch stick, read into one move vector each frame. */
export class Controls {
  readonly move = new Phaser.Math.Vector2();
  private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private readonly wasd: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
  waiting: boolean; // a new player has not walked yet, and the night waits for it; tests walk on at once
  readonly lesson?: Phaser.GameObjects.Text; // read by tests
  private stick: Phaser.Input.Pointer | null = null;
  private readonly ring: Phaser.GameObjects.Image;
  private readonly knob: Phaser.GameObjects.Image;

  /** `teach`: says how to walk until he does. */
  constructor(scene: Phaser.Scene, teach = false) {
    this.waiting = teach;
    if (teach) this.lesson = this.teach(scene);
    this.ring = scene.add
      .image(0, 0, "ring")
      .setScrollFactor(0)
      .setDepth(1e6)
      .setAlpha(0.8)
      .setVisible(false);
    this.knob = scene.add
      .image(0, 0, "knob")
      .setScrollFactor(0)
      .setDepth(1e6)
      .setAlpha(0.8)
      .setVisible(false);
    const keyboard = scene.input.keyboard!;
    this.cursors = keyboard.createCursorKeys();
    this.wasd = keyboard.addKeys("W,A,S,D") as typeof this.wasd;

    // Floating stick: it centres where a thumb lands anywhere but on an icon.
    scene.input.on("pointerdown", (pointer: Phaser.Input.Pointer, over: unknown[]) => {
      if (this.stick || over.length > 0) return;
      this.stick = pointer;
      this.ring.setPosition(pointer.downX, pointer.downY).setVisible(true);
      this.knob.setPosition(pointer.downX, pointer.downY).setVisible(true);
    });
    scene.input.on("pointerup", (pointer: Phaser.Input.Pointer) => this.release(pointer));
    scene.input.on("pointerupoutside", (pointer: Phaser.Input.Pointer) => this.release(pointer));
  }

  /** "Drag to walk" over him, or the keys too where there is a keyboard. */
  private teach(scene: Phaser.Scene) {
    const { width, height } = scene.scale;
    const text = t("Arrows or WASD, or drag to walk");
    return scene.add
      .text(Math.round(width / 2), Math.round(height / 2) - 60, text, {
        ...STYLE,
        color: "#fde68a",
        backgroundColor: "#0b1118",
        padding: { x: 4, y: 4 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(1e6);
  }

  /** Updates `move`: length 1 from the keys, up to 1 from the stick; false while a new player has yet to walk. */
  read(): boolean {
    this.steer();
    if (this.move.lengthSq() > 0) this.waiting = false;
    this.lesson?.setVisible(this.waiting);
    return !this.waiting;
  }

  private steer() {
    const { cursors, wasd, stick, move } = this;
    if (stick && !stick.isDown) this.release(stick); // a cancelled touch sends no pointerup
    if (this.stick) {
      const held = this.stick;
      move.set(held.x - held.downX, held.y - held.downY).limit(RADIUS);
      this.knob.setPosition(held.downX + move.x, held.downY + move.y);
      move.scale(1 / RADIUS);
      return;
    }
    const right = cursors.right.isDown || wasd.D.isDown;
    const left = cursors.left.isDown || wasd.A.isDown;
    const down = cursors.down.isDown || wasd.S.isDown;
    const up = cursors.up.isDown || wasd.W.isDown;
    move.set(Number(right) - Number(left), Number(down) - Number(up));
  }

  private release(pointer: Phaser.Input.Pointer) {
    if (pointer !== this.stick) return;
    this.stick = null;
    this.ring.setVisible(false);
    this.knob.setVisible(false);
  }
}
