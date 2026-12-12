import { expect, test } from "vitest";
import { nutcrackers } from "./nutcrackers";

const frames = new Map(nutcrackers());

test("a Guard wears the King's ice blue while grumpy, and turns pink once calm, as every soldier does", () => {
  for (const key of ["wind-royal-0", "wind-royal-side-1"]) {
    expect(frames.get(key)!.join("")).toMatch(/S/); // ice blue
    expect(frames.get(`${key}-calm`)!.join("")).toMatch(/z/); // pink
    expect(frames.get(`${key}-calm`)!.join("")).not.toMatch(/S/);
  }
  expect(frames.get("wind-guard-0-calm")!.join("")).toMatch(/z/); // a control: a black guard's calm frame turns pink
});
