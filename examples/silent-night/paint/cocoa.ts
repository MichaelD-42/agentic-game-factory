import { GOLD, type Layer, OUT, SNOWR, WOOD, heart, hex, part, pick, ramp, shade } from "./brush";
import { grump } from "./grump";
import { FROM, PLANKS, REDS, TIN, boards, capped } from "./tones";

// The cocoa stand, its foot at (0, 0): a calmed grump serves behind the counter, a big mug on the roof.

const CUP = ramp("8a1c20 c8303a e8584e");
const [HALF, COUNTER, ROOF] = [31, 21, 52]; // px: half its width, and how high its counter and its awning's edge are

/** A mug of cocoa with a marshmallow, `w` px wide, standing at (x, y). */
export function mug(l: Layer, x: number, y: number, w: number) {
  const h = w * 0.95;
  for (let a = -1.5; a < 1.6; a += 0.08)
    l.dot(x + w / 2 + (Math.cos(a) * w) / 4, y - h / 2 + (Math.sin(a) * w) / 4, CUP[1], Math.max(1, w / 9));
  l.fill(x - w / 2, y - h, x + w / 2, y, (p) => pick(CUP, 0.85 - (p - x + w / 2) / w / 1.4));
  l.fill(x - w / 2, y - h, x + w / 2, y - h + Math.max(0, w / 9), () => WOOD[0]);
  l.ball([x - w / 8, y - h], [w / 4, w / 7], SNOWR, FROM);
}

/** `frame`: the server waddles on the spot, his ladle up on the second. */
export const cocoaStand = (frame: number) => (b: Layer) => {
  part(b, (l) => {
    for (const x of [-HALF + 2, HALF - 5]) l.box(x, -ROOF - 4, x + 3, 0, PLANKS[2]);
    l.box(-HALF + 5, -ROOF, HALF - 6, -COUNTER, hex("3a2a24"));
    l.box(-HALF + 5, -36, HALF - 6, -35, PLANKS[1]); // a shelf of clean mugs
  });
  for (const x of [-20, -13, 14, 21]) mug(b, x, -37, 5);
  grump(b, { wear: ["santa"], mood: "smile", joy: frame === 1, frame, lift: 20 });
  part(b, (l) => {
    l.fill(13, -33, 25, -COUNTER, (x) => pick(TIN, 0.75 - (x - 13) / 18)); // the kettle
    l.box(12, -34, 26, -33, TIN[4]);
    l.box(17, -36, 21, -35, WOOD[1]);
  });
  part(b, (l) => {
    boards(l, [-HALF, -COUNTER, HALF, 0], PLANKS, 5);
    l.box(-HALF - 1, -COUNTER - 1, HALF + 1, -COUNTER + 1, PLANKS[4]);
  });
  mug(b, -21, -COUNTER - 2, 8);
  part(b, (l) =>
    l.fill(-11, -16, 11, -4, (x, y) => (Math.hypot(x / 12, (y + 10) / 7.5) < 1 ? SNOWR[2] : null)),
  );
  heart(b, -3, -13);
  part(b, (l) => {
    l.fill(-HALF - 4, -ROOF - 14, HALF + 4, -ROOF + 6, (x, y) => {
      const k = Math.floor((x + 70) / 7);
      const scallop = Math.abs(((x + 70) % 7) - 3.5) > 2.4 ? 2 : 0;
      if (y > -ROOF + 5 - scallop || Math.abs(x) > HALF - 5 + (y + ROOF + 14) * 0.5) return null;
      return pick(k % 2 ? SNOWR : REDS, 0.85 - (y + ROOF + 14) / 40);
    });
    capped(l, -HALF + 5, HALF - 5, -ROOF - 13, 4);
  });
  for (let k = 0; k < 7; k++) {
    const x = -27 + k * 9;
    b.dot(x, -ROOF + 7 + (k % 2), (k + frame) % 2 ? GOLD[3] : OUT, 2); // its string of lights
  }
  part(b, (l) => mug(l, -2, -ROOF - 16, 17));
  shade(b, 0, 0, HALF + 3);
};
