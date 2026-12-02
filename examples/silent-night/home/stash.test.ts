import { expect, test, vi } from "vitest";
import { perks } from "./perks";
import { keep, parse } from "./stash";

test("a saved stash reads back its crumbs, perks and nights won", () => {
  expect(parse('{"crumbs":7}')).toEqual({ crumbs: 7, perks: perks(), nights: 0 });
  expect(parse('{"crumbs":7,"perks":{"cocoa":2,"boots":1}}')).toEqual({
    crumbs: 7,
    perks: { ...perks(), cocoa: 2, boots: 1 },
    nights: 0,
  });
  expect(parse('{"crumbs":7,"nights":1}').nights).toBe(1);
});

test("a missing, corrupt or impossible save starts from 0", () => {
  for (const raw of [null, "", "{", "7", "null", '{"crumbs":-1}', '{"crumbs":1.5}', '{"crumbs":"7"}'])
    expect(parse(raw)).toEqual({ crumbs: 0, perks: perks(), nights: 0 });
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
  expect(parse(store.get("silent-night") ?? null)).toEqual({ crumbs: 5, perks: perks(), nights: 1 });
  vi.unstubAllGlobals();
});
