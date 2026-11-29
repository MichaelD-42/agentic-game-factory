import Phaser from "phaser";

const WIDTH = 320;
const HEIGHT = 180;
const SPEED = 80; // px/s: crosses the 320 px room in 4 s, slow enough to sneak past grandpa later
const STICK = 16; // px the thumb drags from where it landed for full speed

// The Wichtel, facing right, one character per pixel: a tall red cap over the eyes, a white beard
// with the nose poking out, a grey wool tunic and felt boots.
const WICHTEL = [
  "....r.....",
  "....rr....",
  "...rrr....",
  "...rrrr...",
  "..rrrrr...",
  "..rrrrrr..",
  ".rrrrrrrr.",
  ".dddddddd.",
  "..wwwwwwn.",
  ".wwwwwwww.",
  ".gwwwwwwg.",
  "gggwwwwggg",
  "ggggwwgggg",
  ".GGGGGGGG.",
  "..bb..bb..",
  ".bbb..bbb.",
];
const PALETTE: Record<string, string> = {
  r: "#c8423b",
  d: "#8f2a25",
  w: "#eef4f8",
  n: "#e8a77f",
  g: "#7a7f86",
  G: "#5b6067",
  b: "#7a4e34", // lighter than felt-brown so the boots read on the night blue
};

function bake(scene: Phaser.Scene, key: string, rows: string[]) {
  const texture = scene.textures.createCanvas(key, rows[0].length, rows.length)!;
  const ctx = texture.getContext();
  rows.forEach((row, y) =>
    Array.from(row).forEach((char, x) => {
      if (!PALETTE[char]) return;
      ctx.fillStyle = PALETTE[char];
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  texture.refresh();
}

class HouseScene extends Phaser.Scene {
  private wichtel!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
  private stick: Phaser.Input.Pointer | null = null;
  private ring!: Phaser.GameObjects.Image;
  private knob!: Phaser.GameObjects.Image;
  private readonly move = new Phaser.Math.Vector2();

  constructor() {
    super("house");
  }

  create() {
    bake(this, "wichtel", WICHTEL);
    const g = this.add.graphics();
    g.lineStyle(1, 0xeef4f8, 0.5)
      .strokeCircle(STICK + 1, STICK + 1, STICK)
      .generateTexture("ring", 2 * STICK + 2, 2 * STICK + 2);
    g.clear().fillStyle(0xeef4f8, 0.5).fillCircle(5, 5, 5).generateTexture("knob", 10, 10);
    g.destroy();

    this.wichtel = this.physics.add.sprite(WIDTH / 2, HEIGHT / 2, "wichtel").setCollideWorldBounds(true);
    this.ring = this.add.image(0, 0, "ring").setVisible(false);
    this.knob = this.add.image(0, 0, "knob").setVisible(false);
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys("W,A,S,D") as typeof this.wasd;

    // Floating stick: it centres where a thumb lands on the left half, so the right half stays free.
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.stick || pointer.x >= WIDTH / 2) return;
      this.stick = pointer;
      this.ring.setPosition(pointer.downX, pointer.downY).setVisible(true);
      this.knob.setPosition(pointer.downX, pointer.downY).setVisible(true);
    });
    const release = (pointer: Phaser.Input.Pointer) => {
      if (pointer !== this.stick) return;
      this.stick = null;
      this.ring.setVisible(false);
      this.knob.setVisible(false);
    };
    this.input.on("pointerup", release);
    this.input.on("pointerupoutside", release);
    Object.assign(window, { wichtel: this.wichtel });
  }

  update() {
    const { cursors, wasd, stick, move } = this;
    if (stick) {
      move.set(stick.x - stick.downX, stick.y - stick.downY).limit(STICK);
      this.knob.setPosition(stick.downX + move.x, stick.downY + move.y);
      move.scale(1 / STICK);
    } else {
      const right = cursors.right.isDown || wasd.D.isDown;
      const left = cursors.left.isDown || wasd.A.isDown;
      const down = cursors.down.isDown || wasd.S.isDown;
      const up = cursors.up.isDown || wasd.W.isDown;
      move.set(Number(right) - Number(left), Number(down) - Number(up)).normalize();
    }
    this.wichtel.setVelocity(move.x * SPEED, move.y * SPEED);
    if (move.x !== 0) this.wichtel.setFlipX(move.x < 0);
  }
}

// Pixel art: the small canvas is scaled by the largest whole number that fits the window.
const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  pixelArt: true,
  backgroundColor: "#0b1118",
  scale: { mode: Phaser.Scale.NONE, zoom: Phaser.Scale.MAX_ZOOM, autoCenter: Phaser.Scale.CENTER_BOTH },
  // Fixed 60 Hz step: interpolate drawing (examples/present/entities/wizard.ts and wizard/drawing.ts) or it judders at 120/144/59.94 Hz.
  physics: { default: "arcade" },
  scene: HouseScene,
});
addEventListener("resize", () => game.scale.setMaxZoom());
// On window so your tests can read game state, as the example's tests read it there.
Object.assign(window, { game });
