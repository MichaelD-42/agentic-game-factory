import { expect, test, vi } from "vitest";
import { perks } from "./perks";
import { NIGHTS } from "./nights";
import { forget, hang, keep, parse, record, save, saved, toggleFrost } from "./stash";

test("a saved stash reads back its crumbs, perks and nights won", () => {
  expect(parse('{"crumbs":7}')).toEqual({
    crumbs: 7,
    perks: perks(),
    won: 0,
    met: 0,
    frost: 0,
    frosted: 0,
    hung: 0,
    wear: 0,
    cosy: false,
    best: [0, 0, 0, 0, 0, 0],
  });
  expect(parse('{"crumbs":7,"perks":{"cocoa":2,"boots":1}}')).toEqual({
    crumbs: 7,
    perks: { ...perks(), cocoa: 2, boots: 1 },
    won: 0,
    met: 0,
    frost: 0,
    frosted: 0,
    hung: 0,
    wear: 0,
    cosy: false,
    best: [0, 0, 0, 0, 0, 0],
  });
  expect(parse('{"crumbs":7,"nights":1}').won).toBe(1);
  expect(parse('{"nights":1,"met":1}').met).toBe(1); // the elves the hut has welcomed
});

test("a missing, corrupt or impossible save starts from 0", () => {
  for (const raw of [null, "", "{", "7", "null", '{"crumbs":-1}', '{"crumbs":1.5}', '{"crumbs":"7"}'])
    expect(parse(raw)).toEqual({
      crumbs: 0,
      perks: perks(),
      won: 0,
      met: 0,
      frost: 0,
      frosted: 0,
      hung: 0,
      wear: 0,
      cosy: false,
      best: [0, 0, 0, 0, 0, 0],
    });
  for (const nights of ["-1", "1.5", '"1"', "null"]) expect(parse(`{"nights":${nights}}`).won).toBe(0);
});

test("the nights played on Frost and won on Frost read back, an old or impossible save reads Frost off", () => {
  expect(parse('{"crumbs":7,"frost":5,"frosted":1}')).toMatchObject({ frost: 5, frosted: 1 }); // nights 1 and 3 on, night 1 won
  for (const bits of ["-1", "1.5", '"1"', "64", "null"])
    expect(parse(`{"frost":${bits},"frosted":${bits}}`)).toMatchObject({ frost: 0, frosted: 0 });
  expect(parse('{"crumbs":7,"nights":1,"met":1}')).toMatchObject({ frost: 0, frosted: 0 }); // a save from before Frost
});

test("keeping a night won on Frost marks its frost star", () => {
  const store = new Map([["silent-night", '{"crumbs":5,"nights":1,"frost":2}']]);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  keep(15, 1, 1); // night 2 replayed and won on Frost
  keep(3, -1); // a night lost or played without Frost marks nothing
  expect(parse(store.get("silent-night") ?? null)).toMatchObject({ crumbs: 23, frost: 2, frosted: 2 });
  vi.unstubAllGlobals();
});

test("a found ornament is hung at once, counted, and kept beside the rest of the save", () => {
  const store = new Map([["silent-night", '{"crumbs":5,"nights":2,"hung":1,"road":6}']]);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  expect(hang(3)).toBe(2);
  expect(parse(store.get("silent-night") ?? null)).toMatchObject({ crumbs: 5, won: 3, hung: 9 });
  vi.unstubAllGlobals();
});

test("toggling Frost keeps the rest of the save, and a save that can't be read is never overwritten", () => {
  const store = new Map([["silent-night", '{"crumbs":5,"nights":2,"frost":1}']]);
  const getItem = vi.fn((k: string) => store.get(k) ?? null);
  vi.stubGlobal("localStorage", { getItem, setItem: (k: string, v: string) => store.set(k, v) });
  expect(toggleFrost(1)).toBe(true);
  expect(toggleFrost(0)).toBe(true);
  const raw = store.get("silent-night") ?? null;
  expect(parse(raw)).toMatchObject({ crumbs: 5, won: 3, frost: 2 });
  getItem.mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(toggleFrost(0)).toBe(false);
  expect(store.get("silent-night")).toBe(raw);
  vi.unstubAllGlobals();
});

test("an impossible perk tier reads as not bought", () => {
  for (const tier of ["-1", "1.5", '"1"', "3", "null"])
    expect(parse(`{"crumbs":7,"perks":{"cocoa":${tier}}}`).perks.cocoa).toBe(0);
});

test("keeping a night returns the nights won it saved, or nothing when storage is blocked", () => {
  expect(keep(3, 0)).toBeUndefined(); // no localStorage here: blocked
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  expect(keep(3, 0)?.won).toBe(1);
  expect(keep(2, -1)?.won).toBe(1);
  expect(parse(store.get("silent-night") ?? null)).toEqual({
    crumbs: 5,
    perks: perks(),
    won: 1,
    met: 0,
    frost: 0,
    frosted: 0,
    hung: 0,
    wear: 0,
    cosy: false,
    best: [0, 0, 0, 0, 0, 0],
  });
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

test("what he wears is kept, and only a thing the hut has", () => {
  expect(parse('{"crumbs":5,"wear":2}').wear).toBe(2);
  for (const wear of ["99", "-1", "1.5", '"2"']) expect(parse(`{"crumbs":5,"wear":${wear}}`).wear).toBe(0);
});

test("cosy mode is kept, and it and Frost turn each other off", () => {
  expect(parse('{"cosy":true}').cosy).toBe(true);
  expect(parse('{"cosy":1}').cosy).toBe(false);
  const store = new Map([["silent-night", '{"crumbs":5,"nights":2,"cosy":true}']]);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  toggleFrost(1);
  expect(parse(store.get("silent-night") ?? null)).toMatchObject({ cosy: false, frost: 2 });
  vi.unstubAllGlobals();
});

test("each night's fastest win is kept, and a slower one never replaces it", () => {
  const store = new Map([["silent-night", '{"crumbs":5,"nights":2}']]);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  for (const seconds of [230.9, 215.2, 260]) record(1, seconds);
  expect(parse(store.get("silent-night") ?? null)).toMatchObject({ crumbs: 5, best: [0, 215, 0, 0, 0, 0] });
  expect(parse('{"best":[1.5,-2,"3",200],"road":6}').best).toEqual([0, 0, 0, 200, 0, 0]);
  expect(parse('{"best":7}').best).toEqual([0, 0, 0, 0, 0, 0]);
  vi.unstubAllGlobals();
});

test("a save from before the bakery keeps every night it had: from the fourth on they move one further", () => {
  const old = '{"crumbs":5,"nights":5,"met":4,"frost":24,"frosted":9,"hung":31,"best":[1,2,3,4,5]}';
  expect(parse(old)).toMatchObject({
    crumbs: 5,
    won: 63,
    met: 5,
    frost: 48, // the factory and the castle
    frosted: 17, // night 1 and the factory
    hung: 55, // all but the bakery's
    best: [1, 2, 3, 0, 4, 5],
  });
  expect(parse('{"nights":3,"met":3,"frost":7}')).toMatchObject({ won: 7, met: 3, frost: 7 });
  expect(parse('{"nights":4,"best":[1,2,3,4,5,6],"road":6}')).toMatchObject({
    won: 15,
    best: [1, 2, 3, 4, 5, 6],
  });
});

test("a save is carried over once only", () => {
  const store = new Map([["silent-night", '{"crumbs":5,"nights":4,"best":[1,2,3,4,5]}']]);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  for (let k = 0; k < 3; k++) keep(1, -1);
  expect(parse(store.get("silent-night") ?? null)).toMatchObject({
    crumbs: 8,
    won: 31,
    best: [1, 2, 3, 0, 4, 5],
  });
  vi.unstubAllGlobals();
});

test("every night's state is saved under its place, so a night added to the road later moves nothing", () => {
  const store = new Map([
    ["silent-night", '{"crumbs":5,"nights":4,"met":4,"road":6,"best":[90,0,0,100,0,0],"hung":9}'],
  ]);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  const before = parse(store.get("silent-night") ?? null);
  save(before);
  const { places } = JSON.parse(store.get("silent-night") ?? "") as { places: Record<string, unknown> };
  expect(places).toMatchObject({
    woods: { won: true, hung: true, best: 90 },
    village: { won: true },
    lake: { won: true },
    bakery: { won: true, hung: true, best: 100 },
  });
  expect(Object.keys(places)).toHaveLength(4);
  expect(parse(store.get("silent-night") ?? null)).toEqual(before);
  vi.unstubAllGlobals();
});

test("a place this game does not know, or nonsense for one, is left out", () => {
  const raw =
    '{"crumbs":5,"places":{"moon":{"won":true},"woods":{"won":true,"best":"7"},"village":3,"lake":null}}';
  expect(parse(raw)).toMatchObject({ crumbs: 5, won: 1, best: NIGHTS.map(() => 0) });
});
