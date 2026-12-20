import { expect, test } from "vitest";
import { accompany, mood, tune } from "./score";
import { PLACES } from "./places";
import { TUNES } from "./tunes";
import { DELIVERIES } from "./chimneys";
import { night } from "./night";

const pieces = TUNES.flatMap(({ night, boss }, i) => [
  [`night ${i + 1}`, night] as const,
  [`night ${i + 1} boss`, boss] as const,
]);

test("every night has a tune and a march that no other night has", () => {
  expect(TUNES).toHaveLength(PLACES.length);
  expect(new Set(pieces.map(([, { melody }]) => melody)).size).toBe(2 * PLACES.length);
});

test.each(pieces)("the %s piece: every melody bar is full, and every bar has a chord", (_, piece) => {
  const bars = piece.melody.split("|").map((bar) => bar.trim().split(/\s+/));
  expect(bars).toHaveLength(piece.chords.length);
  for (const bar of bars)
    expect(
      bar.reduce((sum, note) => sum + Number(note.split(":")[1]), 0),
      bar.join(" "),
    ).toBe(piece.bar);
  expect(() => accompany(piece, piece.figure)).not.toThrow(); // a chord without its notes
  for (const [eighth] of piece.figure) expect(eighth).toBeLessThan(piece.bar);
});

test("a tune's notes follow each other, and a rest only takes time", () => {
  expect(tune("C5:2 -:1 | E5:3")).toEqual([
    { note: "C5", at: 0, duration: 480 },
    { note: "E5", at: 720, duration: 720 },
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
