import { expect, test } from "vitest";
import { perks } from "./perks";
import { parse } from "./stash";

test("a saved stash reads back its crumbs and perks", () => {
  expect(parse('{"crumbs":7}')).toEqual({ crumbs: 7, perks: perks() });
  expect(parse('{"crumbs":7,"perks":{"cocoa":2,"boots":1}}')).toEqual({
    crumbs: 7,
    perks: { ...perks(), cocoa: 2, boots: 1 },
  });
});

test("a missing, corrupt or impossible save starts from 0", () => {
  for (const raw of [null, "", "{", "7", "null", '{"crumbs":-1}', '{"crumbs":1.5}', '{"crumbs":"7"}'])
    expect(parse(raw)).toEqual({ crumbs: 0, perks: perks() });
});

test("an impossible perk tier reads as not bought", () => {
  for (const tier of ["-1", "1.5", '"1"', "3", "null"])
    expect(parse(`{"crumbs":7,"perks":{"cocoa":${tier}}}`).perks.cocoa).toBe(0);
});
