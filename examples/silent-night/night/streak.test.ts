import { expect, test } from "vitest";
import { Streak } from "./streak";

const DT = 1 / 60;
const n = (pacified: number, crumbs = 0, cocoa = 5) => ({ pacified, crumbs, cocoa });

test("a chain counts the grumps calmed in a row, and ends on a lost mug or 3 s without one, never on a mug won back", () => {
  const s = new Streak();
  for (let k = 1; k <= 8; k++) for (let t = 0; t < 2.5; t += DT) s.step(n(k), DT);
  expect(s.count).toBe(8);
  s.step(n(9, 0, 6), DT);
  expect(s.count).toBe(9);
  for (let t = 0; t < 3.1; t += DT) s.step(n(9, 0, 6), DT);
  expect(s.count).toBe(0);
  s.step(n(12, 0, 6), DT);
  s.step(n(13, 0, 5), DT);
  expect(s.count).toBe(0);
});

test("a chain bursts once as it passes 25, 50 and 100", () => {
  const s = new Streak();
  const marks = [];
  for (let k = 3; k <= 120; k += 3) marks.push(s.step(n(k), DT));
  expect(marks.filter((m) => m > 0)).toEqual([25, 50, 100]);
});

test("crumbs caught within 0.6 s of each other climb the scale, and a longer gap starts it again", () => {
  const s = new Streak();
  const notes = [1, 2, 3].map((crumbs) => {
    s.step(n(0, crumbs), 0.2);
    return s.note;
  });
  expect(notes).toEqual([0, 1, 2]);
  s.step(n(0, 3), 0.7);
  s.step(n(0, 4), DT);
  expect(s.note).toBe(0);
});
