import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { ELVES } from "./home/elves";
import { NIGHTS } from "./home/nights";
import { COOKIES, SLOTS } from "./home/dress";
import { SHOP } from "./home/perks";
import { GERMAN } from "./german";
import { CARDS } from "./night/faces";
import { PLACES } from "./night/places";

const here = import.meta.dirname;
const source = ["", "home/", "night/"]
  .flatMap((dir) => readdirSync(`${here}/${dir}`).map((name) => dir + name))
  .filter((name) => name.endsWith(".ts") && !/\.(test|spec)\.ts$/.test(name) && !name.startsWith("german"))
  .map((name) => readFileSync(`${here}/${name}`, "utf8"))
  .join("\n");

/** Every text said with t("..."), and the texts kept in tables. */
const said = [
  ...[...source.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)].map(
    ([, text]) => JSON.parse(`"${text}"`) as string,
  ),
  ...Object.values(CARDS).flatMap(([, name, effect]) => [name, effect]),
  ...Object.values(SHOP).flatMap(([, name, tells]) => [name, tells]),
  ...ELVES.flatMap((elf) => elf.lines),
  ...NIGHTS.flatMap(({ name, where }) => [name, where]),
  ...COOKIES,
  ...SLOTS.flatMap(({ label, parts }) => [label, ...parts]),
  ...PLACES.flatMap(({ boss }) => [boss().name, boss().called]),
];
const longest = (text: string) => Math.max(...text.split(/\s/).map((word) => word.length));

test("every text the game says has its German, with the same blanks to fill", () => {
  expect(said.length).toBeGreaterThan(120);
  expect(said.filter((text) => !(text in GERMAN))).toEqual([]);
  const blanks = (text: string) => (text.match(/\{\d\}/g) ?? []).sort();
  for (const [en, de] of Object.entries(GERMAN)) expect(blanks(de), en).toEqual(blanks(en));
});

test("no German text is one the game no longer says", () => {
  const all = source.replace(/\\n/g, "\n");
  const unused = Object.keys(GERMAN).filter((en) => !said.includes(en) && !all.includes(en));
  expect(unused.filter((en) => !/el(f|ves) free$/.test(en))).toEqual([]); // the menu builds these two
});

test("German words fit their cards, the sack's prizes, the hut's cards and the elves' bubbles", () => {
  for (const [, name, effect] of Object.values(CARDS)) {
    expect(longest(GERMAN[name]), name).toBeLessThanOrEqual(10);
    expect(longest(GERMAN[effect]), effect).toBeLessThanOrEqual(12);
  }
  for (const [, name, tells] of Object.values(SHOP)) {
    expect(GERMAN[name].length, name).toBeLessThanOrEqual(9);
    expect(GERMAN[tells].length, tells).toBeLessThanOrEqual(70);
  }
  for (const line of ELVES.flatMap((elf) => elf.lines))
    expect(longest(GERMAN[line]), line).toBeLessThanOrEqual(15);
});
