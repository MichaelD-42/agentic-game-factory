import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { arrange, barLine, instruments, type Cue } from "./arrange";
import { PLAYERS } from "./players";
import { tune, type Piece } from "./score";
import { HOME, TUNES } from "./tunes";

const FILES = readdirSync("examples/silent-night/assets/band");
const pieces: [string, Piece][] = [
  ["hut", HOME],
  ...TUNES.flatMap(({ night, boss }, i): [string, Piece][] => [
    [`night ${i + 1}`, night],
    [`night ${i + 1} boss`, boss],
  ]),
];
const verses = pieces.flatMap(([name, piece]) =>
  piece.band.verses.map((sections, k) => {
    const t = k % 2 === 1 && piece.second ? piece.second : piece;
    const cues = arrange(t, piece.bar, piece.figure, sections, piece.band.press);
    return { name: `${name}, verse ${k + 1}`, t, piece, sections, cues };
  }),
);
const drum = ({ note }: Cue) => typeof note === "string";

test.each(verses)("$name: every note lies where its player sounds natural", ({ cues }) => {
  const strained = cues
    .filter((cue) => !drum(cue))
    .filter(({ who, note }) => Number(note) < PLAYERS[who].low || Number(note) > PLAYERS[who].high)
    .map(({ who, note, at }) => `${who} ${note} at ${at}`);
  expect(strained).toEqual([]);
});

test.each(verses)(
  "$name: a lead carries every note of the tune, inside its bars",
  ({ t, piece, sections, cues }) => {
    const band = cues.filter(({ layer }) => layer === "band");
    for (const { note, at } of tune(t.melody)) {
      const { lead } = sections[Math.floor(at / piece.bar / 8) % sections.length];
      for (const part of lead) {
        const [who, up] = typeof part === "string" ? [part, 0] : part;
        expect(
          band.some((cue) => cue.who === who && cue.at === at && cue.note === note + up),
          `${who} at ${at}`,
        ).toBe(true);
      }
    }
    for (const { at } of cues) expect(at).toBeLessThan(t.chords.length * piece.bar);
  },
);

test.each(verses)("$name: the notes come in order, and no player strikes one twice at once", ({ cues }) => {
  expect(cues.map(({ at }) => at)).toEqual(cues.map(({ at }) => at).sort((a, b) => a - b));
  const pads = cues.filter(({ who }) => who === "pad").map(({ note, at }) => `${note} ${at}`);
  expect(new Set(pads).size).toBe(pads.length);
});

test.each(pieces)("the %s: no two verses are arranged alike", (_, { band }) => {
  expect(band.verses.length).toBeGreaterThan(1);
  expect(new Set(band.verses.map((v) => JSON.stringify(v))).size).toBe(band.verses.length);
});

test("every instrument and every drum has its samples", () => {
  const all = verses.flatMap(({ cues }) => cues);
  for (const who of instruments(all))
    expect(FILES.filter((f) => f.startsWith(`${who}-`)).length, who).toBeGreaterThan(0);
  for (const { note } of all.filter(drum)) expect(FILES).toContain(`perc-${note}.mp3`);
});

test("a change waits for the next bar line, and never comes before the verse", () => {
  expect(barLine(10, 2, 13.1)).toBe(14);
  expect(barLine(10, 2, 14)).toBe(14);
  expect(barLine(10, 2, 9)).toBe(10);
});
