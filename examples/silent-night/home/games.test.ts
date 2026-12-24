import { expect, test, vi } from "vitest";
import { planted } from "../planted";
import { forget, game, hang, keep, kept, play, saved, toggleFrost } from "./stash";

/** Storage that holds `entries`. */
function storage(entries: [string, string][]) {
  const store = new Map(entries);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
  return store;
}

test("a reset empties its own game and nothing else", () => {
  expect(saved()).toBe(false); // no localStorage here: blocked
  expect(() => forget(0)).not.toThrow();
  const store = storage([
    ["silent-night", planted('{"crumbs":0,"perks":{"boots":1}}')], // all crumbs spent
    ["silent-night-2", planted('{"crumbs":8}')],
    ["silent-night-muted", "1"],
  ]);
  expect(saved(0)).toBe(true);
  forget(0);
  expect(saved(0)).toBe(false);
  expect([...store.keys()]).toEqual(["silent-night-2", "silent-night-muted"]);
  vi.unstubAllGlobals();
});

test("each of the three games is saved for itself, the save there was before them is the first, and the last played is remembered", async () => {
  const before = planted('{"crumbs":500,"nights":4}');
  const store = storage([["silent-night", before]]);
  expect(game()).toBe(0);
  expect(kept().crumbs).toBe(500);
  play(1);
  expect(saved()).toBe(false);
  keep(7, 0);
  toggleFrost(1);
  hang(0);
  play(2);
  keep(9, -1);
  expect(store.get("silent-night")).toBe(before);
  expect([0, 1, 2].map((n) => kept(n).crumbs)).toEqual([500, 7, 9]);
  expect([0, 1, 2].map((n) => kept(n).won)).toEqual([15, 1, 0]);
  vi.resetModules();
  expect((await import("./stash")).game()).toBe(2); // after a reload
  store.set("silent-night-game", "7");
  vi.resetModules();
  expect((await import("./stash")).game()).toBe(0);
  play(0);
  vi.unstubAllGlobals();
});

test("a game with only an ornament or a snowman part found is not empty", () => {
  for (const found of ['{"hung":2}', '{"parts":2}']) {
    storage([["silent-night", planted(found)]]);
    expect(saved(), found).toBe(true);
  }
  storage([["silent-night", planted('{"cosy":true,"frost":3}')]]); // begun, nothing won yet
  expect(saved()).toBe(false);
  vi.unstubAllGlobals();
});
