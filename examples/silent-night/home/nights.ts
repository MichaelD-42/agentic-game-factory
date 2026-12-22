/** What a night is called by in the code and the save; its ground is drawn by the same name. */
export type Ground =
  "woods" | "village" | "forest" | "lake" | "market" | "bakery" | "mountain" | "factory" | "castle";

/** The road to Santa, a sign each on the night map: what it is called, where, and its place. */
export const NIGHTS: { name: string; where: string; place: Ground }[] = [
  { name: "Night 1", where: "The woods", place: "woods" },
  { name: "Night 2", where: "The village", place: "village" },
  { name: "Night 3", where: "The enchanted forest", place: "forest" },
  { name: "Night 4", where: "The lake", place: "lake" },
  { name: "Night 5", where: "The Christmas market", place: "market" },
  { name: "Night 6", where: "The bakery", place: "bakery" },
  { name: "Night 7", where: "The snowy mountain", place: "mountain" },
  { name: "Night 8", where: "The factory", place: "factory" },
  { name: "Night 9", where: "The castle", place: "castle" },
];

/** Which night `place` is, 0 for night 1. */
export const nth = (place: Ground) => NIGHTS.findIndex((night) => night.place === place);

/** Night k (0 for night 1) is open up to one past the furthest night won; `won` has a bit a night. */
export const open = (k: number, won: number) => k === 0 || (k < NIGHTS.length && won >> (k - 1) > 0);

/** The night the map chooses first: the first open one not won yet, or the last once all are won. */
export const first = (won: number) => {
  const k = NIGHTS.findIndex((_, i) => (won & (1 << i)) === 0);
  return k < 0 ? NIGHTS.length - 1 : k;
};

/** How many nights `bits` holds. */
export function count(bits: number) {
  let n = 0;
  for (let rest = bits; rest > 0; rest >>= 1) n += rest & 1;
  return n;
}
