import { expect, test } from "vitest";
import { GATHERINGS, GUESTS } from "./gatherings";

const TIGHT = 7; // px: closer, two guests read as one

test.each(GATHERINGS)("the $name's guests each have their own place, near its middle", ({ spot, hop }) => {
  const at = Array.from({ length: GUESTS }, () => ({ x: 0, y: 0 }));
  for (let t = 0; t < 30; t += 0.25) {
    at.forEach((out, k) => spot(out, k, t));
    at.forEach(({ x, y }, k) => {
      expect(Math.hypot(x, y)).toBeLessThan(64); // as far as it keeps from a house
      expect(hop(k, t)).toBeGreaterThanOrEqual(0);
      const next = at[(k + 1) % GUESTS];
      expect(Math.hypot(x - next.x, y - next.y)).toBeGreaterThan(TIGHT);
    });
  }
});
