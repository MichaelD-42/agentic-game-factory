// The elves' moves, made from the one grid each is drawn as (elves.ts): two walking steps, a blink, and both arms thrown up.

const LEGS = 18; // the rows above the boots
const CAP = 7; // the row their raised hands begin at
const TIP = 4; // rows of the cap's tip, which sways against the step
const EYES = 10; // its row
/** One boot down, the other lifted behind. */
const STEPS = [
  ["...kbbk..kkkk...", "...kkkk........."],
  ["...kkkk..kbbk...", ".........kkkk..."],
];
const sway = (row: string, by: number) => (by < 0 ? `${row.slice(1)}.` : `.${row.slice(0, -1)}`);
const put = (row: string, x: number, chars: string) => row.slice(0, x) + chars + row.slice(x + chars.length);

/** Both arms up: `hand` over a `sleeve`, beside the face, and the tunic closed where they hung. */
function cheering(rows: string[], sleeve: string, hand: string) {
  const arms = [
    "kk",
    `k${hand}`,
    `k${hand}`,
    `k${sleeve}`,
    `k${sleeve}`,
    `k${sleeve}${sleeve}`,
    `.k${sleeve}`,
    `..k`,
  ];
  return rows.map((row, y) => {
    if (y === 15 || y === 16) return `..k${sleeve.repeat(10)}k..`;
    const left = arms[y - CAP];
    if (!left) return row;
    const right = Array.from(left).reverse().join("");
    return put(put(row, 0, left), 16 - right.length, right);
  });
}

/** Elf `key`'s frames beside her still one: `<key>-step-0` and `-1`, `<key>-blink` and `<key>-up`. */
export function moves(key: string, rows: string[], sleeve: string, hand = "n"): [string, string[]][] {
  return [
    ...STEPS.map((boots, k): [string, string[]] => [
      `${key}-step-${k}`,
      [...rows.slice(0, TIP).map((row) => sway(row, k === 0 ? 1 : -1)), ...rows.slice(TIP, LEGS), ...boots],
    ]),
    [
      `${key}-blink`,
      rows.map((row, y) => (y === EYES ? put(row, 4, row.slice(4, 12).replace(/k/g, "N")) : row)),
    ],
    [`${key}-up`, cheering(rows, sleeve, hand)],
  ];
}
