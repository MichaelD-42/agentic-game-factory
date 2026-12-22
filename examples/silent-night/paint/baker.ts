import { type At, INK, type Layer, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM, type Stance, coloured, feet, glare, maw } from "./faces";
import { PLANKS } from "./tones";

const COCOA = ramp("3a2018 5e3626 875238 b07a56 d9aa84");
const APRON = ramp("8f9cbc b9c5dc e2e9f4 ffffff");

/** The Grumpy Baker at the night's size, his feet on y 0: cocoa-brown fur, a floured apron, a moustache and a chef's hat as tall as his
 * head. `tool`: his rolling pin at his side or shaken overhead, or a lump of dough heaved up. */
export function baker(
  b: Layer,
  { face = "grumpy", legs = 0, tool = "side" }: Stance & { tool?: "side" | "up" | "dough" | "none" },
) {
  const fur = coloured(face, COCOA);
  feet(b, 9, fur, legs, [7, 7]);
  const right: At = tool === "up" || tool === "dough" ? [23, -56] : tool === "side" ? [26, -18] : [25, -13];
  const left: At = tool === "dough" ? [-23, -56] : [-25, -15];
  part(b, (l) => {
    for (const [s, hand] of [
      [-1, left],
      [1, right],
    ] as const) {
      l.line([s * 18, -29], hand, 8, fur[s > 0 ? 2 : 1]);
      l.ball(hand, [5, 5], fur, FROM);
    }
  });
  part(b, (l) => {
    l.ball([0, -21], [23, 17], fur, FROM, { fuzz: 0.07 });
    l.fill(-15, -33, 15, -5, (x, y) => {
      if (Math.abs(x) > 9 + (y + 33) * 0.32 || Math.hypot(x / 21, (y + 21) / 16) > 1) return null;
      const pocket = y > -18 && y < -9 && Math.abs(x) < 8;
      return pocket && (y < -17 || Math.abs(x) > 7) ? APRON[0] : pick(APRON, 0.75 + x / 50);
    });
    l.line([-20, -20], [20, -20], 1.6, APRON[1]); // its strings
    for (const [x, y, r] of [
      [-6, -27, 2],
      [5, -24, 1.6],
      [9, -12, 2.2],
    ])
      l.ball([x, y], [r, r * 0.8], [hex("c79a62")]); // dough on it
  });
  part(b, (l) => {
    l.ball([0, -44], [21, 15.5], fur, FROM, { fuzz: 0.09 });
    glare(l, [0, -46], { gap: 8, r: 3.8, face, iris: ramp("d9692f f59e42 fdd36a fff3b0") });
    maw(l, [0, -32.5], 8, face);
    if (face === "calm") for (const s of [-1, 1]) l.ball([s * 15, -40], [2.8, 1.6], [hex("ff8ac0")]);
  });
  moustache(b, face === "calm");
  hat(b);
  if (tool === "dough")
    part(b, (l) => l.ball([0, -88], [16, 9], ramp("a88050 d0a970 ecd09c fbeccb"), FROM, { fuzz: 0.06 }));
  if (tool === "side" || tool === "up") rollingPin(b, right, tool === "up");
}

const rollingPin = (b: Layer, [x, y]: At, up: boolean) =>
  part(b, (l) => {
    const [dx, dy] = up ? [0.94, -0.34] : [0.3, 0.95];
    const at = (d: number): At => [x + dx * d, y + dy * d];
    l.line(at(-6), at(up ? 28 : 18), 2.4, hex("c8423b"));
    l.line(at(up ? 3 : -2), at(up ? 23 : 14), 8, PLANKS[3]);
    l.line(at(up ? 3 : -2), at(up ? 23 : 14), 3, PLANKS[4]);
  });

/** Curled up, and a red nose over it. */
function moustache(b: Layer, calm: boolean) {
  part(b, (l) => {
    for (const s of [-1, 1])
      for (let t = 0; t <= 1; t += 0.05)
        l.ball(
          [s * (2 + t * 12), -37 + Math.sin(t * 3) * 1.6 - t * t * 5],
          [2.6 - t * 1.5, 2.2 - t * 1.2],
          calm ? ramp("8a2a60 c8508e") : INK,
          FROM,
        );
    l.ball([0, -40.5], [3.8, 3], calm ? ramp("c8508e fbaad2") : ramp("9c4a3a d9785a f5a888"), FROM);
  });
}

function hat(b: Layer) {
  part(b, (l) => {
    for (const [x, y, r] of [
      [-10, -74, 9],
      [10, -74, 9],
      [0, -79, 11],
      [0, -71, 10],
    ])
      l.ball([x, y], [r, r * 0.9], SNOWR, FROM);
    l.fill(-14, -70, 14, -57, (x, y) =>
      Math.abs(x) < 13 + (y + 70) * -0.05
        ? pick(SNOWR, (Math.round(x) + 40) % 6 === 0 ? 0.3 : 0.8 + x / 60)
        : null,
    );
  });
  part(b, (l) => l.fill(-16, -60, 16, -56, (x) => pick(SNOWR, 0.85 + x / 80)));
}
