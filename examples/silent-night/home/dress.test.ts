import { beforeEach, expect, test, vi } from "vitest";
import { ALL, SLOTS, after, has, missing, partOf } from "./dress";
import { find, kept } from "./stash";

const kept0 = new Map<string, string>();
beforeEach(() => {
  kept0.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => kept0.get(key) ?? null,
    setItem: (key: string, value: string) => kept0.set(key, value),
  });
});
const planted = (more: object) => kept0.set("silent-night", JSON.stringify({ places: {}, ...more }));

test("every part to be found fits one slot, none of them there from the start", () => {
  const all = Array.from({ length: ALL }, (_, n) => partOf(n));
  expect(new Set(all.map(({ slot, k }) => `${slot}-${k}`)).size).toBe(16);
  for (const { slot, k } of all) {
    expect(SLOTS[slot].parts[k]).toBeDefined();
    expect([has(0, slot, 0), has(0, slot, k)]).toEqual([true, false]);
  }
});

test("a button goes round what the child has", () => {
  expect(after(0, 0, 0)).toBe(0); // the bucket alone
  const crown = 1 << 1;
  expect([after(crown, 0, 0), after(crown, 0, 2)]).toEqual([2, 0]);
});

test("a part found is kept, and he puts it on unless he wears another find there", () => {
  expect(find(5)).toBe(1); // the candy cane, his second nose
  expect(kept()).toMatchObject({ parts: 1 << 5, snowman: [0, 2, 0, 0] });
  expect(find(4)).toBe(2);
  expect(kept().snowman).toEqual([0, 2, 0, 0]);
  expect(missing(kept().parts)).toHaveLength(14);
});

test("a save wears only what was found, and throws only a cookie there is", () => {
  planted({ parts: 1, snowman: [1, 3, "x", 9], cookie: 4 });
  expect(kept()).toMatchObject({ parts: 1, snowman: [1, 0, 0, 0], cookie: 4 });
  planted({ parts: 1 << 16, snowman: 7, cookie: 5 });
  expect(kept()).toMatchObject({ parts: 0, snowman: [0, 0, 0, 0], cookie: 0 });
});
