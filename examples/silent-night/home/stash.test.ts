import { expect, test, vi } from "vitest";
import { perks } from "./perks";
import { forget, keep, parse, saved } from "./stash";

test("a saved stash reads back its crumbs, perks and nights won", () => {
  expect(parse('{"crumbs":7}')).toEqual({ crumbs: 7, perks: perks(), nights: 0, met: 0 });
  expect(parse('{"crumbs":7,"perks":{"cocoa":2,"boots":1}}')).toEqual({
    crumbs: 7,
    perks: { ...perks(), cocoa: 2, boots: 1 },
    nights: 0,
    met: 0,
  });
  expect(parse('{"crumbs":7,"nights":1}').nights).toBe(1);
  expect(parse('{"nights":1,"met":1}').met).toBe(1); // the elves the hut has welcomed
});

test("a missing, corrupt or impossible save starts from 0", () => {
  for (const raw of [null, "", "{", "7", "null", '{"crumbs":-1}', '{"crumbs":1.5}', '{"crumbs":"7"}'])
    expect(parse(raw)).toEqual({ crumbs: 0, perks: perks(), nights: 0, met: 0 });
  for (const nights of ["-1", "1.5", '"1"', "null"]) expect(parse(`{"nights":${nights}}`).nights).toBe(0);
});

test("an impossible perk tier reads as not bought", () => {
  for (const tier of ["-1", "1.5", '"1"', "3", "null"])
    expect(parse(`{"crumbs":7,"perks":{"cocoa":${tier}}}`).perks.cocoa).toBe(0);
});

test("keeping a night returns the nights won it saved, or nothing when storage is blocked", () => {
  expect(keep(3, true)).toBeUndefined(); // no localStorage here: blocked
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  expect(keep(3, true)).toBe(1);
  expect(keep(2, false)).toBe(1);
  expect(parse(store.get("silent-night") ?? null)).toEqual({ crumbs: 5, perks: perks(), nights: 1, met: 0 });
  vi.unstubAllGlobals();
});

test("a new game forgets the stash and only that", () => {
  expect(saved()).toBe(false); // no localStorage here: blocked
  expect(forget).not.toThrow();
  const store = new Map([
    ["silent-night", '{"crumbs":0,"perks":{"boots":1}}'], // all crumbs spent
    ["silent-night-muted", "1"],
  ]);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    removeItem: (k: string) => store.delete(k),
  });
  expect(saved()).toBe(true);
  forget();
  expect(saved()).toBe(false);
  expect([...store.keys()]).toEqual(["silent-night-muted"]);
  vi.unstubAllGlobals();
});
