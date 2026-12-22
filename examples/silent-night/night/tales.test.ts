import { expect, test } from "vitest";
import at from "./sheet.json";
import { NIGHTS } from "../home/nights";
import type { Stage } from "./stagecraft";
import { TALES } from "./tales";

/** A stage that writes down what stands where. */
function notes() {
  const put: { k: number; key: string; dx: number }[] = [];
  const s = {
    put: (k: number, key: string, dx: number) => (put.push({ k, key, dx }), s),
    lay: (k: number, key: string, dx: number) => (put.push({ k, key, dx }), s),
    flip: () => s,
    turn: () => s,
    away: () => s,
  };
  return { put, stage: s as unknown as Stage };
}

/** What stands where at every frame of a place's scene. */
function frames(place: (typeof NIGHTS)[number]["place"]) {
  const tale = TALES[place];
  return Array.from({ length: tale.long * 60 + 1 }, (_, i) => {
    const { put, stage } = notes();
    tale.play(stage, i / 60);
    return put;
  });
}

test.each(NIGHTS)(
  "the scene of $where has its cast painted, on its ground, and nobody jumps",
  ({ place }) => {
    const { cast, wide } = TALES[place];
    const all = frames(place);
    for (const { k, key, dx } of all.flat()) {
      expect(key in at, key).toBe(true);
      expect(k).toBeLessThan(cast);
      expect(Math.abs(dx), key).toBeLessThanOrEqual(wide + 8);
    }
    const jumps = (key: string) => /snowball-small|rope|kidsled/.test(key); // thrown anew, or another thing in its place
    all.slice(1).forEach((put, i) => {
      for (const { k, key, dx } of put) {
        const before = all[i].find((was) => was.k === k && !jumps(was.key) && !jumps(key));
        if (before) expect(Math.abs(dx - before.dx), `${key} at ${i / 60}`).toBeLessThan(12);
      }
    });
    expect(new Set(all.flat().map(({ key }) => key)).size).toBeGreaterThan(2);
  },
);
