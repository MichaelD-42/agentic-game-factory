import { expect, test } from "vitest";
import { onIce } from "./ice";
import { night, stepNight } from "./night";
import { perks } from "../home/perks";

test("ice covers about a third of the lake, the same at every repeat of its tile", () => {
  let ice = 0;
  let samples = 0;
  for (let y = 0; y < 512; y += 4)
    for (let x = 0; x < 512; x += 4) {
      samples++;
      if (onIce(x, y)) ice++;
      expect(onIce(x - 1024, y + 512)).toBe(onIce(x, y));
    }
  expect(ice / samples).toBeGreaterThan(0.28);
  expect(ice / samples).toBeLessThan(0.4);
});

/** A spot on ice and one on snow, each with ice or snow 60 px all round, so a slide stays on it. */
function spots() {
  const found: { ice?: [number, number]; snow?: [number, number] } = {};
  for (let y = 0; y < 512; y += 8)
    for (let x = 0; x < 512; x += 8) {
      const ice = onIce(x, y);
      const kind = ice ? "ice" : "snow";
      if (found[kind]) continue;
      let all = true;
      for (let a = 0; a < 8; a++) all &&= onIce(x + 60 * Math.cos(a), y + 60 * Math.sin(a)) === ice;
      if (all) found[kind] = [x, y];
    }
  return found as { ice: [number, number]; snow: [number, number] };
}

test("on the lake's ice the Wichtel slides on after the keys are released; on its snow, and in the woods, he stops", () => {
  const glide = (played: number, [x, y]: [number, number]) => {
    const n = night(1, 2000, perks(), 2, played);
    n.safe = 1e9;
    n.joy = -Infinity;
    n.spawnIn = Infinity;
    n.wichtel.x = n.wichtel.prevX = x;
    n.wichtel.y = n.wichtel.prevY = y;
    for (let t = 0; t < 1; t += 1 / 60) stepNight(n, 1, 0, 1 / 60);
    for (let t = 0; t < 0.3; t += 1 / 60) stepNight(n, 0, 0, 1 / 60);
    return n.wichtel.x - n.wichtel.prevX;
  };
  const { ice, snow } = spots();
  expect(glide(2, ice)).toBeGreaterThan(0);
  expect(glide(2, snow)).toBe(0);
  expect(glide(0, ice)).toBe(0); // the woods have no ice
});
