import Phaser from "phaser";

// Moonlit snow, seamless: night-blue base, curved drifts lit on top and shaded below,
// and sparkles, from a seeded generator so every load looks the same. Pixels wrap at the edges.
export function snow(scene: Phaser.Scene) {
  const size = 512; // big enough that its repeat hides among the trees
  const texture = scene.textures.createCanvas("snow", size, size)!;
  const ctx = texture.getContext();
  ctx.fillStyle = "#4a5f80";
  ctx.fillRect(0, 0, size, size);
  const random = new Phaser.Math.RandomDataGenerator(["snow"]);
  const dot = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect((x + size) % size, (y + size) % size, 1, 1);
  };
  for (let i = 0; i < 190; i++) {
    const x = random.between(0, size - 1);
    const y = random.between(0, size - 1);
    const length = random.between(10, 30);
    const height = random.between(1, 3);
    for (let d = 0; d < length; d++) {
      const lift = Math.round(Math.sin((Math.PI * d) / length) * height);
      dot(x + d, y - lift, "#6d84a8");
      dot(x + d, y - lift + 1, "#3d5070");
    }
  }
  for (let i = 0; i < 960; i++) {
    dot(random.between(0, size - 1), random.between(0, size - 1), i % 3 ? "#8ea3c4" : "#eef4f8");
  }
  texture.refresh();
}

// The warm light a lit hut throws on the snow: two flat ellipses with dithered rims, as the art has no soft gradients.
export function glow(scene: Phaser.Scene) {
  const texture = scene.textures.createCanvas("glow", 96, 48)!;
  const ctx = texture.getContext();
  ctx.fillStyle = "rgba(255, 176, 70, 0.22)";
  const rims = [47, 41, 30, 24]; // px: each ellipse's dithered rim, then its solid middle
  for (let i = 0; i < 96 * 48; i++) {
    const x = i % 96;
    const y = Math.floor(i / 96);
    const r = Math.hypot(x - 47.5, (y - 23.5) * 2);
    const solid = rims.filter((rim, k) => r < rim && (k % 2 === 1 || (x + y) % 2 === 0)).length;
    for (let k = 0; k < Math.ceil(solid / 2); k++) ctx.fillRect(x, y, 1, 1);
  }
  texture.refresh();
}

// Falling snow, seamless: mostly single pixels, a few of two, so near flakes read as nearer.
export function flakes(scene: Phaser.Scene) {
  const size = 256;
  const texture = scene.textures.createCanvas("flakes", size, size)!;
  const ctx = texture.getContext();
  const random = new Phaser.Math.RandomDataGenerator(["flakes"]);
  ctx.fillStyle = "#eef4f8";
  for (let i = 0; i < 60; i++) {
    const flake = i % 4 === 0 ? 2 : 1;
    ctx.fillRect(random.between(0, size - 2), random.between(0, size - 2), flake, flake);
  }
  texture.refresh();
}
