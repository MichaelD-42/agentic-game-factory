// Saves the tests plant, written short: `nights` won, so many or every one before a place, or "all"; a bit a night for the rest.
import { count, NIGHTS, nth, type Ground } from "./home/nights";

type Short = {
  nights?: number | Ground | "all";
  frost?: number;
  frosted?: number;
  hung?: number;
  best?: number[];
};

/** The save the game would have written for `short`, JSON both; one written by the game stays as it is. */
export function planted(short: string) {
  const {
    nights: upTo = 0,
    frost = 0,
    frosted = 0,
    hung = 0,
    best = [],
    ...rest
  } = JSON.parse(short) as Short;
  if ("places" in rest) return short;
  const nights = upTo === "all" ? NIGHTS.length : typeof upTo === "string" ? nth(upTo) : upTo;
  if (nights < 0 || nights > NIGHTS.length || count(frost | frosted | hung) > NIGHTS.length)
    throw new Error(`no such night: ${short}`);
  const has = (bits: number, k: number) => (bits & (1 << k)) !== 0;
  const places = Object.fromEntries(
    NIGHTS.map(({ place }, k) => [
      place,
      {
        won: k < nights,
        frost: has(frost, k),
        frosted: has(frosted, k),
        hung: has(hung, k),
        best: best[k] ?? 0,
      },
    ]),
  );
  return JSON.stringify({ ...rest, places });
}
