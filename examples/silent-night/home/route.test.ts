import { expect, test } from "vitest";
import { route } from "./route";

test("a road of nine places is longer than a small lying view, and fits a wide one", () => {
  const small = route(480, 270, 9);
  expect(small.gap).toBe(88);
  expect(small.scroll).toBe(8 * 88 + 120 - 480);
  expect(route(960, 540, 9).scroll).toBe(0);
  expect(route(480, 270, 5).scroll).toBe(0);
});

test("on an upright phone nine places keep 92 px apart and the road goes on below the view", () => {
  const { places, scroll } = route(320, 568, 9);
  expect(Math.round(places[1].y - places[0].y)).toBe(92);
  const foot = places[8].y + 142 + 48; // the last place and the lines under it
  expect(Math.round(foot - (568 - 142))).toBe(scroll);
  expect(route(390, 844, 5).scroll).toBe(0);
});

test("a place asked for comes to the middle, as far as the road's ends let it", () => {
  const way = route(480, 270, 9);
  expect(way.shift(4)).toBe(0);
  expect(way.shift(0)).toBe(way.scroll / 2);
  expect(way.shift(8)).toBe(-way.scroll / 2);
  const tall = route(320, 568, 9);
  expect(tall.shift(0)).toBe(0);
  expect(tall.shift(8)).toBe(-tall.scroll);
});

test("the painted snow, 906 px below the horizon, reaches under the end of an upright phone's road", () => {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [480, 960],
  ]) {
    const { places, horizon } = route(w, h, 9);
    expect(places[8].y + 142 + 48 - horizon).toBeLessThanOrEqual(906);
  }
});
