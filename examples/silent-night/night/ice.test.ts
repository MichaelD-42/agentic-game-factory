import { expect, test } from "vitest";
import { Horde } from "./horde";
import { random } from "./random";
import { SHORE, TILE, offIce, onIce } from "./ice";
import { grove, woods } from "./woods";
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

/** A Humbug walks 1 s at a Wichtel 200 px right of it, then he steps round behind it; returns its x 0.3 s later less its x then. */
function overshoot(royal: boolean, ice: boolean) {
  const horde = new Horde();
  const i = horde.spawnAt(0, 0);
  horde.royal[i] = royal ? 1 : 0;
  horde.ice = () => ice;
  for (let t = 0; t < 1 - 1e-9; t += 1 / 60) horde.step(200, 0, 1 / 60, 1e9, random(1));
  const x = horde.x[i];
  for (let t = 0; t < 0.3 - 1e-9; t += 1 / 60) horde.step(x - 100, 0, 1 / 60, 1e9, random(1));
  return horde.x[i] - x;
}

test("an Ice Humbug slides on ice as the Wichtel does: 0.3 s after he steps aside it still moves on past where he was", () => {
  expect(overshoot(true, true)).toBeGreaterThan(0);
  expect(overshoot(true, false)).toBeLessThan(0); // off the ice it turns at once
  expect(overshoot(false, true)).toBeLessThan(0); // a plain Humbug never slides
});

test("offIce keeps SHORE px of snow round every tree a grove plants on the lake's ice tile", () => {
  const sizes = new Map(woods().map(([key, rows]) => [key, [rows[0].length, rows.length]]));
  for (const seed of [1, 2, 3]) {
    const frac = random(seed);
    const dice = {
      frac,
      between: (min: number, max: number) => min + Math.floor(frac() * (max - min + 1)),
      normal: () => 1 - 2 * frac(),
      pick: <T>(items: T[]) => items[Math.floor(frac() * items.length)],
    };
    const wet: string[] = [];
    let standing = 0;
    grove(3 * TILE, dice, (x, y, key) => {
      const [width, height] = sizes.get(key)!;
      if (!offIce(x, y, width, height)) return;
      standing++;
      for (let dy = -SHORE; dy <= height + SHORE; dy++)
        for (let dx = -SHORE; dx <= width + SHORE; dx++)
          if (onIce(x - width / 2 + dx, y - height + dy)) return void wet.push(`${key} at ${x}, ${y}`);
    });
    expect(wet).toEqual([]);
    expect(standing).toBeGreaterThan(100); // the lake's snow between the patches still holds trees
  }
});
