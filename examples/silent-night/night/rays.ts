import type Phaser from "phaser";

const RAYS = 12;

/** Golden rays `reach` px from one middle, baked once, fading out in steps. */
export function bakeRays(scene: Phaser.Scene, reach: number) {
  if (scene.textures.exists("rays")) return;
  const size = 2 * reach;
  const texture = scene.textures.createCanvas("rays", size, size)!;
  const ctx = texture.getContext();
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const [dx, dy] = [x - reach + 0.5, y - reach + 0.5];
      const far = Math.hypot(dx, dy) / reach;
      const turn = ((Math.atan2(dy, dx) / (2 * Math.PI) + 1) * RAYS) % 1;
      if (far > 1 || turn > 0.5) continue;
      ctx.fillStyle = `rgba(253, 200, 90, ${Math.ceil((1 - far) * 6) / 12})`;
      ctx.fillRect(x, y, 1, 1);
    }
  texture.refresh();
}
