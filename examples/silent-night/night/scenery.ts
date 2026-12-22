import at from "./sheet.json";

// The nights' background props by texture key; paint/props.ts and paint/wares.ts paint them, furnish.ts says where they stand.
// `<kind>`, `<kind>-<look>`, and `~<frame>` after either for a frame of its move.

const PLACES: Record<string, number[]> = at;

export const kindOf = (key: string) => key.replace(/(-\d)?(~\d)?$/, "");

/** The painted picture's width and height in px. */
export const sizeOf = (key: string) => PLACES[key].slice(2);

/** Every look of a prop's kind. */
export const looksOf = (kind: string) =>
  Object.keys(PLACES).filter((key) => !key.includes("~") && kindOf(key) === kind);

/** Whether a prop has the frames to move. */
export const moves = (key: string) => `${key}~1` in PLACES;
