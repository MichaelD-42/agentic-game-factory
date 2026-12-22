import { UPRIGHT } from "../view";
import { NIGHTS } from "./nights";

// On a lying view, px, all on one grid with everything else:
const PLACED = 108; // a place is tall
const BEFORE = 22; // of it its sign covers, in front of it
const UNDER = 165; // from the lower places' tops to the view's bottom: a place, its best time and the lines
const STAGGER = 0.23; // of the view's height the second and fourth places stand farther up the road
const ENDS = 120; // of its width the outer two places take
const WIDEST = 170; // between two places at most
const CLOSEST = 88; // and at least: a longer road than the view scrolls
const LAND_OVER = 56; // from the farther places' tops down the snow begins
// On an upright phone, px from the view's top or bottom:
const HEAD = 14; // the title
const ROAD = 62; // the first place's top at the earliest
const FOOT = 48; // the lines under the last place
const LAND = 640; // the snow in a view reaches this far below the horizon at most
const PLACE = 142; // px a place is tall there, twice its picture
const STEP = 92; // px between two places there at least
const STAND = 44; // px of it its sign covers, in front of it

/** Where everything on the road to Santa is, px from its card's centre: zigzagging along a road that fills the view, or on an upright phone winding down
 * the whole screen past places twice the size. */
export type Route = {
  tall: boolean;
  gap: number; // px between two signs along the view
  big: boolean; // the places are the bigger painted ones
  horizon: number;
  size: number; // how many times its size everything on it is drawn
  signs: { x: number; y: number }[]; // each sign's middle and top edge
  places: { x: number; y: number }[]; // each place's
  scroll: number; // px the road is longer than the view
  ends: [number, number]; // how far the road moves, px
  shift(k: number): number; // where it lies with place k in the middle, as far as its ends let it
  lines: number[]; // the title's, the night's name's, the keys' and the Frost line's tops
};

const between = (least: number, v: number, most: number) => Math.min(most, Math.max(least, v));

/** The route of `nights` places in a view that size, whose card's centre is a quarter down. */
export function route(width: number, height: number, nights = NIGHTS.length): Route {
  const last = nights - 1;
  const each = Array.from({ length: nights }, (_, k) => k);
  if (height <= width * UPRIGHT) {
    const top = -Math.round(height / 4);
    const gap = between(CLOSEST, Math.floor((width - ENDS) / last), WIDEST);
    const scroll = Math.max(0, last * gap + ENDS - width);
    const low = top + height - UNDER;
    const places = each.map((k) => ({
      x: Math.round((k - last / 2) * gap),
      y: k % 2 ? low - Math.round(height * STAGGER) : low,
    }));
    return {
      tall: false,
      big: true,
      gap,
      scroll,
      ends: [-scroll / 2, scroll / 2],
      shift: (k) => between(-scroll / 2, 0 - places[k].x, scroll / 2),
      horizon: places[1].y + LAND_OVER,
      size: 1,
      signs: places.map(({ x, y }) => ({ x, y: y + PLACED - BEFORE })),
      places,
      lines: [top + 8, top + 22, top + height - 11, top + height - 22],
    };
  }
  const top = -Math.round(height / 4);
  const horizon = Math.max(ROAD + 40, height - LAND);
  const start = horizon - 40;
  const step = Math.max(STEP, (height - FOOT - PLACE - start) / last);
  const scroll = Math.max(0, Math.round(start + last * step + PLACE + FOOT - height));
  const places = each.map((k) => ({
    x: Math.round(((k % 2 ? 1 : -1) * Math.min(width, 440)) / 4),
    y: Math.round(top + start + k * step),
  }));
  return {
    tall: true,
    big: false,
    gap: PLACE / 3,
    scroll,
    ends: [-scroll, 0],
    shift: (k) => between(-scroll, Math.round(height / 4 - places[k].y - PLACE / 2), 0),
    horizon: top + horizon,
    size: 2,
    signs: places.map(({ x, y }) => ({ x, y: y + PLACE - STAND })),
    places,
    lines: [top + HEAD, top + HEAD + 18, top + height - 16, top + height - 32],
  };
}
