import Phaser from "phaser";

const EVERY = 300; // ms between two rockets
const RISE = 620; // ms one climbs
const SPARKS = 80;
const COLOURS = [
  [0xfde68a, 0xf59e42],
  [0xf472b6, 0xfff0f8],
  [0x7fe0b4, 0xeef4f8],
  [0x7fb8ff, 0xeef4f8],
];

/** Rockets climb from below the view and burst over it, one after the other, while `scene` runs. */
export function fireworks(scene: Phaser.Scene) {
  const burst = COLOURS.map((tint) =>
    scene.add.particles(0, 0, "spark", {
      emitting: false,
      maxAliveParticles: 4 * SPARKS,
      lifespan: { min: 700, max: 1500 },
      speed: { min: 40, max: 110 },
      gravityY: 45,
      tint,
      scale: { start: 2.4, end: 0.8 },
      alpha: { start: 1, end: 0, ease: "Cubic.easeIn" },
    }),
  );
  let shot = 0;
  scene.time.addEvent({
    delay: EVERY,
    loop: true,
    startAt: EVERY - 1,
    callback: () => {
      const { width, height } = scene.scale;
      const emitter = burst[shot % burst.length];
      const x = Math.round(width * (0.12 + 0.76 * ((shot++ * 0.618) % 1)));
      const rocket = scene.add.image(x, height + 4, "spark").setTint(0xfde68a);
      scene.tweens.add({
        targets: rocket,
        y: Math.round(height * Phaser.Math.FloatBetween(0.1, 0.45)),
        x: x + Phaser.Math.Between(-12, 12),
        duration: RISE,
        ease: "Quad.easeOut",
        onComplete: () => {
          emitter.explode(SPARKS, rocket.x, rocket.y);
          rocket.destroy();
        },
      });
    },
  });
  return burst;
}
