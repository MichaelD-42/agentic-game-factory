import { expect, test } from "vitest";
import { parse } from "./stash";

test("a saved stash reads back its crumbs", () => {
  expect(parse('{"crumbs":7}')).toBe(7);
});

test("a missing, corrupt or impossible save starts from 0", () => {
  for (const raw of [null, "", "{", "7", "null", '{"crumbs":-1}', '{"crumbs":1.5}', '{"crumbs":"7"}'])
    expect(parse(raw)).toBe(0);
});
