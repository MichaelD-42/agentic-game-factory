import Phaser from "phaser";

export const RADIUS = 16; // px the thumb drags from where it landed for full speed

/** Arrow keys, WASD and a floating touch stick, read into one move vector each frame. */
export class Controls {
  readonly move = new Phaser.Math.Vector2();
  private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private readonly wasd: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
  private stick: Phaser.Input.Pointer | null = null;
  private readonly ring: Phaser.GameObjects.Image;
  private readonly knob: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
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

    // Floating stick: it centres where a thumb lands on the left half, so the right half stays free.
    scene.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.stick || pointer.x >= scene.scale.width / 2) return;
      this.stick = pointer;
      this.ring.setPosition(pointer.downX, pointer.downY).setVisible(true);
      this.knob.setPosition(pointer.downX, pointer.downY).setVisible(true);
    });
    scene.input.on("pointerup", (pointer: Phaser.Input.Pointer) => this.release(pointer));
    scene.input.on("pointerupoutside", (pointer: Phaser.Input.Pointer) => this.release(pointer));
  }

  /** Updates `move`: length 1 from the keys, up to 1 from the stick. */
  read() {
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
