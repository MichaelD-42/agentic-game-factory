import { expect, test } from "vitest";
import { CARDS, hint } from "./faces";
import { EVOLUTIONS, TOP, tiers, type Evolution, type Tiers, type Upgrade } from "./gifts";
import { night } from "./night";
import { perks } from "../home/perks";

const ALL = night(
  1,
  2000,
  { ...perks(), baubles: 1, star: 1, reindeer: 1, scarf: 1, lantern: 1, sock: 1 },
  4,
).pool;
const at = (some: Partial<Tiers>, gone: Upgrade[] = []) => ({
  tiers: { ...tiers(), ...some },
  pool: ALL.filter((u) => !gone.includes(u)),
});

test("a gift's card names the partner it evolves with, then the tier it evolves at once the partner is taken", () => {
  expect(hint("icicle", at({}))).toBe("Evolves with Quick hands");
  expect(hint("icicle", at({ icicle: 3, quick: 1 }))).toBe("Evolves at Lv 5");
});

test("a partner's card names the gift it evolves, only while that gift is carried and the partner is not taken", () => {
  expect(hint("quick", at({}))).toBe("");
  expect(hint("quick", at({ icicle: 1 }))).toBe("Evolves Icicle");
  expect(hint("quick", at({ icicle: 1, quick: 1 }))).toBe("");
});

test("Quick hands with both its gifts carried names the one at the higher tier", () => {
  expect(hint("quick", at({ icicle: 2, cane: 3 }))).toBe("Evolves Candy cane");
  expect(hint("quick", at({ icicle: 3, cane: 2 }))).toBe("Evolves Icicle");
});

test("no hint names a partner or an evolution the night's pool does not hold", () => {
  expect(hint("baubles", at({}, ["sock"]))).toBe("");
  expect(hint("baubles", at({ sock: 1 }, ["sock"]))).toBe("Evolves at Lv 5"); // taken before it was banished
  expect(hint("icicle", at({ quick: 1 }, ["blizzard"]))).toBe("");
  expect(hint("quick", at({ icicle: 1 }, ["blizzard"]))).toBe("");
});

test("every evolution's card says what it does and names its pair; cocoa hints at nothing", () => {
  for (const e of Object.keys(EVOLUTIONS) as Evolution[]) {
    const [gift, partner] = EVOLUTIONS[e];
    expect(CARDS[e][3], e).not.toBe("");
    expect(hint(e, at({}))).toBe(`${CARDS[gift][2]} ${TOP} + ${CARDS[partner][2]}`);
  }
  expect(hint("cocoa", at({}))).toBe("");
});
