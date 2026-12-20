// How a grump's plain grid becomes a round, fuzzy body: lit from the upper left, mottled, squat or tall, with arms that swing.

/** A coat: the fur, its shade, and where the light falls (palette.ts). */
export type Coat = readonly [string, string, string];
export const PINK: Coat = ["z", "Z", "P"]; // a calmed one's

const filled = (row: string) => row.search(/[^.]/);

/** Paints the body's h and H in `coat`: a lit rim along its upper left, and a few tufts in the shade's colour. */
export function coated(rows: string[], [fur, shade, light]: Coat) {
  return rows.map((row, y) =>
    row.replace(/[hH]/g, (char, x: number) => {
      if (char === "H") return shade;
      const top = rows.findIndex((above) => above[x] !== ".");
      const edge = x - filled(row);
      if (x < row.length * 0.7 && (y - top === 1 || (edge === 1 && y < rows.length * 0.6))) return light;
      return (x * 5 + y * 7) % 19 === 0 ? shade : fur;
    }),
  );
}

const MIDDLE = 6; // the column a squat one is wider at
const BARE = 5; // the face's one empty row
/** The same 12 px grump as it is, squat or tall. */
export const SHAPES: ((rows: string[]) => string[])[] = [
  (rows) => rows,
  (rows) =>
    rows
      .filter((_, y) => y !== BARE)
      .map((row) => row.slice(0, MIDDLE) + row[MIDDLE].repeat(2) + row.slice(MIDDLE)),
  (rows) => rows.flatMap((row, y) => (y === BARE ? [row, row, row] : [row])),
];

const PAD = "..";
const LEVEL = 7; // rows above its feet's last the arms start
/** Two short arms out of its sides, `left` and `right` rows higher than level. */
export function armed(rows: string[], left: number, right: number) {
  const grid = rows.map((row) => Array.from(PAD + row + PAD));
  const arm = (up: number, side: 1 | -1) => {
    const at = rows.length - LEVEL - up;
    const edge = (y: number) => (side > 0 ? filled(rows[y]) : rows[y].search(/\.*$/) - 1) + PAD.length;
    const x = edge(at);
    for (const y of [at, at + 1]) {
      grid[y][x] = grid[y][x - side] = "h";
      grid[y][x - 2 * side] = "k";
    }
    for (const y of [at - 1, at + 2]) if (grid[y][x - side] === ".") grid[y][x - side] = "k";
  };
  arm(left, 1);
  arm(right, -1);
  return grid.map((row) => row.join(""));
}
