import { type C, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM, PLANKS, type Paint } from "./tones";

// Snowmen, standing and melted by a hug.

export const HAT = ramp("10141c 232b3a 3a465c");

/** A snowman `h` px tall in hat and scarf; `hat`: worn, lifted, or knocked off. */
export const snowman =
  (h: number, scarf: C, felt: C[], worn: "on" | "up" | "off" = "on", woolly = false): Paint =>
  (b) => {
    const r = h * 0.3;
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.line(
          [s * r * 0.7, -h * 0.56],
          [s * (r + 5), -h * 0.56 - (s > 0 && worn === "up" ? 8 : 3)],
          1.2,
          PLANKS[1],
        );
        l.line([s * (r + 3), -h * 0.56 - 2], [s * (r + 6), -h * 0.56 - 1], 1, PLANKS[1]);
      }
    });
    part(b, (l) => {
      l.ball([0, -r * 0.92], [r * 1.12, r], SNOWR, FROM);
      l.ball([0, -h * 0.68], [r * 0.82, r * 0.78], SNOWR, FROM);
      const y = Math.round(-h * 0.7);
      for (const s of [-1, 1]) l.box(s * 2.6 - 0.5, y - 2, s * 2.6 + 0.4, y - 1, OUT);
      l.line([0.5, y + 1], [5, y + 1.6], 1.8, hex("f5832a"));
      for (const v of [-0.44, -0.3]) l.dot(0, h * v, OUT, 2);
      for (const s of [-1, 1]) l.dot(s * 4, y + 1, hex("f4b4bc"), 2);
    });
    part(b, (l) => {
      l.box(-r * 0.7, -h * 0.5 - 1, r * 0.7, -h * 0.5 + 1, scarf);
      l.box(r * 0.2, -h * 0.5, r * 0.2 + 2, -h * 0.5 + 6, scarf);
    });
    if (worn !== "off") part(b, (l) => brim(l, -h * 0.86 - (worn === "up" ? 5 : 0), felt, woolly));
  };

function brim(l: Layer, y: number, felt: C[], woolly = false) {
  if (woolly) {
    l.ball([0, y], [5.6, 5], felt, FROM);
    l.box(-6, y + 1, 5, y + 3, SNOWR[2]);
    l.ball([0, y - 6], [1.9, 1.9], SNOWR);
    return;
  }
  l.fill(-4, y - 7, 4, y + 1, (x) => pick(felt, 0.4 + x / 12));
  l.box(-4, y - 1, 4, y, hex("c8423b"));
  l.box(-7, y + 1, 6, y + 2, felt[1]);
}

export const melted = (key: string, scarf: C, felt: C[]): [string, Paint][] => [
  [key, snowman(26, scarf, felt)],
  [`${key}~1`, snowman(26, scarf, felt, "up")],
  [`${key}~2`, snowman(26, scarf, felt, "off")],
  [`${key}~3`, (b) => part(b, (l) => brim(l, -2, felt))],
];
