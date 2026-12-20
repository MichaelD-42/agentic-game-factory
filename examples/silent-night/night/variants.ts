// How the background props in woodland.ts, hamlet.ts, lakeside.ts, playroom.ts and throneroom.ts are drawn: filled shapes
// only, the outline added here, and each kind in several colours.

/** The shape with its dark outline, `swap`'s palette letters changed: `{ r: "f" }` turns its red green. */
export function drawn(rows: readonly string[], swap: Record<string, string> = {}) {
  const width = Math.max(...rows.map((row) => row.length)) + 2;
  const blank = ".".repeat(width);
  const grid = [blank, ...rows.map((row) => `.${row}`.padEnd(width, ".")), blank];
  const filled = (x: number, y: number) => ![undefined, ".", "k"].includes(grid[y]?.[x]);
  return grid.map((row, y) =>
    row
      .split("")
      .map((char, x) => {
        if (char !== ".") return swap[char] ?? char;
        return filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1) ? "k" : ".";
      })
      .join(""),
  );
}

/** `name-0`, `name-1` and so on: the shape in its own colours, then once for each of `swaps`. */
export const variants = (name: string, rows: readonly string[], ...swaps: Record<string, string>[]) =>
  Object.fromEntries([{}, ...swaps].map((swap, k) => [`${name}-${k}`, drawn(rows, swap)]));
