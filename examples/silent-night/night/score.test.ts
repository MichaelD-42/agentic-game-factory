import { expect, test } from "vitest";
import { accompany, mood, triad, tune } from "./score";
import { PLACES } from "./places";
import { TUNES } from "./tunes";
import { DELIVERIES } from "./chimneys";
import { night } from "./night";

const pieces = TUNES.flatMap(({ night, boss }, i) => [
  [`night ${i + 1}`, night] as const,
  [`night ${i + 1} boss`, boss] as const,
]);
const tunes = pieces.flatMap(([name, { bar, figure, second, ...first }]) => [
  { name, bar, figure, ...first },
  ...(second ? [{ name: `${name}, second`, bar, figure, ...second }] : []),
]);

test("every night has a tune and a march that no other night has", () => {
  expect(TUNES).toHaveLength(PLACES.length);
  expect(new Set(pieces.map(([, { melody }]) => melody)).size).toBe(2 * PLACES.length);
  expect(tunes).toHaveLength(3 * PLACES.length); // and a second tune
});

test.each(tunes)("$name: every melody bar is full, and every bar has a chord", (piece) => {
  const bars = piece.melody.split("|").map((bar) => bar.trim().split(/\s+/));
  expect(bars).toHaveLength(piece.chords.length);
  for (const bar of bars)
    expect(
      bar.reduce((sum, note) => sum + Number(note.split(":")[1]), 0),
      bar.join(" "),
    ).toBe(piece.bar);
  expect(() => accompany(piece, piece.bar, piece.figure)).not.toThrow(); // a chord without its notes
  for (const [eighth] of piece.figure) expect(eighth).toBeLessThan(piece.bar);
});

test("a tune's notes follow each other, and a rest only takes time", () => {
  expect(tune("C5:2 -:1 | E5:3 | Bb4:1 C#5:1")).toEqual([
    { note: 72, at: 0, duration: 2 },
    { note: 76, at: 3, duration: 3 },
    { note: 70, at: 6, duration: 1 },
    { note: 73, at: 7, duration: 1 },
  ]);
});

test("the music follows the night: calm, late for the last delivery, the General's while he is awake, quiet at its end", () => {
  const n = night(1, 291);
  expect(mood(n)).toBe("calm");
  n.chimney.delivered = DELIVERIES - 1;
  expect(mood(n)).toBe("late");
  n.general.state = "march";
  expect(mood(n)).toBe("boss");
  n.won = true;
  expect(mood(n)).toBe("quiet");
  n.won = false;
  n.asleep = true;
  expect(mood(n)).toBe("quiet");
});

test("a chord's name gives its three notes", () => {
  expect(triad("C")).toEqual([0, 4, 7]);
  expect(triad("Gm")).toEqual([7, 10, 2]);
  expect(triad("Bb")).toEqual([10, 2, 5]);
});
