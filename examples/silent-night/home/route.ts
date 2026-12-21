import { UPRIGHT } from "../view";
import { NIGHTS } from "./nights";

const WIDE = 72; // px between two signs' middles, one painted place wide: five fit an upright phone's 375 px view
const ENDS = 72; // px of the view the outer two signs and he beside the first need past their middles
const SIGNS_Y = 34; // px below the title's centre: the signs' top edge
const HORIZON = 52; // px below it the snow begins: the signs stand just in front of it
const PLACES_Y = 88; // px below it the places' tops are
// On an upright phone, px from the view's top or bottom:
const HEAD = 14; // the title
const ROAD = 62; // the first place's top at the earliest
const FOOT = 48; // the lines under the last place
const LAND = 640; // the painted snow reaches this far below the horizon
const PLACE = 142; // px a place is tall there, twice its picture
const STAND = 44; // px of it its sign covers, in front of it

/** Where everything on the road to Santa is, px from its card's centre: along one line, or on an upright phone winding down
 * the whole screen past places twice the size. */
export type Route = {
  tall: boolean;
  gap: number; // px between two signs side by side: how wide each one's tap target may be
  horizon: number;
  size: number; // how many times its size everything on it is drawn
  signs: { x: number; y: number }[]; // each sign's middle and top edge
  places: { x: number; y: number }[]; // each place's
  lines: number[]; // the title's, the night's name's, the keys' and the Frost line's tops
};

/** The route in a view that size, whose card's centre is a quarter down. */
export function route(width: number, height: number): Route {
  const last = NIGHTS.length - 1;
  if (height <= width * UPRIGHT) {
    const gap = Math.min(WIDE, Math.floor((width - ENDS) / last)); // closer on the narrowest screens
    const at = (y: number) => NIGHTS.map((_, k) => ({ x: (k - last / 2) * gap, y }));
    return {
      tall: false,
      gap,
      horizon: HORIZON,
      size: 1,
      signs: at(SIGNS_Y),
      places: at(PLACES_Y),
      lines: [-20, -4, 16, SIGNS_Y + 44],
    };
  }
  const top = -Math.round(height / 4);
  const horizon = Math.max(ROAD + 40, height - LAND);
  const start = horizon - 40;
  const step = (height - FOOT - PLACE - start) / last;
  const places = NIGHTS.map((_, k) => ({
    x: Math.round(((k % 2 ? 1 : -1) * Math.min(width, 440)) / 4),
    y: Math.round(top + start + k * step),
  }));
  return {
    tall: true,
    gap: PLACE / 3,
    horizon: top + horizon,
    size: 2,
    signs: places.map(({ x, y }) => ({ x, y: y + PLACE - STAND })),
    places,
    lines: [top + HEAD, top + HEAD + 18, top + height - 16, top + height - 32],
  };
}
