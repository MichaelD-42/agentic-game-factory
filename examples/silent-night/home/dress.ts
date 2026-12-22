// What the children choose: the cookie the Wichtel throws, and their own snowman's parts, some of them found in the nights.

/** The cookies he can throw, by name as the hut shows it; `cookie`, then `cookie-1` and on, are their pictures. */
export const COOKIES = ["round", "star", "heart", "gingerbread man", "crescent"];
export const cookieKey = (k: number) => (k === 0 ? "cookie" : `cookie-${k}`);

/** The snowman's four places and what fits there; the first of each is there from the start, the others lie in the nights' snow. */
export const SLOTS: { slot: string; label: string; parts: string[] }[] = [
  { slot: "hat", label: "Hat", parts: ["old bucket", "top hat", "crown", "wizard's hat", "pirate's hat"] },
  { slot: "nose", label: "Nose", parts: ["carrot", "red ball", "candy cane", "pink star", "icicle"] },
  {
    slot: "scarf",
    label: "Scarf",
    parts: ["red scarf", "rainbow scarf", "bow tie", "fairy lights", "holly wreath"],
  },
  { slot: "arms", label: "Arms", parts: ["twigs", "mittens", "candy arms", "angel's wings", "umbrella"] },
];
const EACH = SLOTS[0].parts.length - 1; // to be found of each
export const ALL = SLOTS.length * EACH;

/** Part `n` of those to be found, 0 to ALL - 1: which slot it fits and which of that slot's it is. */
export const partOf = (n: number) => ({ slot: Math.floor(n / EACH), k: (n % EACH) + 1 });

/** Whether `parts`, a bit each found, has the k-th of a slot. */
export const has = (parts: number, slot: number, k: number) =>
  k === 0 || (parts & (1 << (slot * EACH + k - 1))) !== 0;

/** The next part the child has for a slot after its k-th. */
export function after(parts: number, slot: number, k: number) {
  let next = k;
  do next = (next + 1) % (EACH + 1);
  while (!has(parts, slot, next));
  return next;
}

/** The parts not found yet. */
export const missing = (parts: number) =>
  Array.from({ length: ALL }, (_, n) => n).filter((n) => (parts & (1 << n)) === 0);
