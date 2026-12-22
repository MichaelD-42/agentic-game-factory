import { type Layer, hex, part } from "./brush";
import { grump } from "./grump";

const [SKIN, GILT, STICK] = [hex("f4e6c4"), hex("f0c050"), hex("a87442")];

/** The Drummer: a grump in ear muffs behind a red drum, a stick up by turns; calmed he drums on for joy. */
export function drummer(l: Layer, frame: number, calm: boolean) {
  grump(l, { wear: ["muffs"], size: 1.15, tough: 1, frame, mood: calm ? "smile" : "scowl" });
  part(l, (b) => {
    b.box(-6, -6, 6, 1, hex("c8423b"));
    b.box(-6, -6, 6, -6, SKIN);
    b.box(-6, -5, 6, -5, GILT);
    b.box(-6, 1, 6, 1, GILT);
    for (const x of [-4, 0, 4]) b.line([x - 2, -4], [x, 0], 1, SKIN);
  });
  for (const s of [-1, 1]) {
    const y = s > 0 === (frame === 1) ? -16 : -9;
    part(l, (b) => {
      b.line([s * 11, y + 3], [s * 6, y], 1, STICK);
      b.dot(s * 6 - 1, y - 1, SKIN, 2);
    });
  }
}
