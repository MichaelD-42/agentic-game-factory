import at from "./sheet.json";
import { CROUCH } from "./acts";
import type { General } from "./general";
import {
  ALMOND,
  APPLE,
  BISCUIT,
  CALM,
  CAROLER,
  CHARGER,
  DRUMMER,
  ENGINE,
  FIR,
  GENERAL,
  GINGER,
  GOLDEN,
  GOOSE,
  GOSLING,
  ICER,
  JACK,
  JUMPER,
  NUTCRACKER,
  ROLLER,
  SHOOTER,
  SLEEPYHEAD,
  SMOKER,
  SNOWBALLER,
  SPRIG,
  TIDDLER,
  WAGON,
  type Horde,
} from "./horde";
import { WAKE, asleep, peeks } from "./firs";
import { ROLLS, WOBBLE, rolled, rolling } from "./apples";
import { drawing } from "./smoke";
import { RATTLE, popped } from "./visitors";
import type { Night } from "./night";

// Which picture each grump shows: its kind, how tough it is, its step, its warning and its smile.

const looks = (key: string) => [`${key}-0`, `${key}-1`, `${key}-0-calm`, `${key}-1-calm`]; // two grumpy frames, then two calm
const faces = (key: string) => [
  ...looks(key),
  `${key}-0-blink`,
  `${key}-1-blink`,
  `${key}-0-shout`,
  `${key}-1-shout`,
  `${key}-gape`,
];
const LOOKS = 16; // of a Humbug: paint/grump.ts dresses each
const STEPS = 4; // of toughness: a mild frown to bared teeth
/** A soldier's looks, `count` of each cloth, from the front and the side; `wind` ones with their key, and it turning. */
const troop = (cloth: string, count: number, wind: string) =>
  Array.from({ length: count }, (_, k) =>
    [`${wind}${cloth}-${k}`, `${wind}${cloth}-${k}-side`].map((key) => [
      ...looks(key),
      ...(wind ? [`${key}-turn-0`, `${key}-turn-1`] : []),
    ]),
  );
const NUTS = [troop("nut", 15, ""), troop("guard", 5, "")];
const WINDS = [troop("nut", 15, "wind-"), troop("guard", 5, "wind-")];
const ROYALS = troop("royal", 5, "wind-"); // the castle's Guards, always wind-up ones
const ICE = Array.from({ length: STEPS }, (_, step) => looks(`ice-humbug-${step}`));
const SKIERS = Array.from({ length: 6 }, (_, k) => [`skier-${k}`, `skier-${k}-side`].map(looks)); // the mountain's rows
const PUSHING = ["roller-push-0", "roller-push-1"]; // a hare about to let its snowball go
const TURN = 0.12; // s per quarter turn of a standing wind-up soldier's key
const GUARD = 27; // grump points from which a nutcracker is of the black guard: minute three on
const WINK = 2.7; // s between two blinks of a Humbug
const SHUT = 0.14; // s one lasts
const NEAR = 52; // px from the Wichtel it shouts at him
const GAPES = 0.22; // s it gapes before it smiles
const STEP = 9; // grump points per step of a Humbug's toughness: a minute or two each
const HUMBUGS = Array.from({ length: LOOKS }, (_, look) =>
  Array.from({ length: STEPS }, (_, step) => faces(`humbug-${look}-${step}`)),
);
const ICINGS = 3; // ways a gingerbread man is iced
const SAME: Record<number, string[][]> = {
  // kinds that look the same however tough they are
  [GOLDEN]: [looks("golden")],
  [TIDDLER]: Array.from({ length: 3 }, (_, k) => looks(`tiddler-${k}`)),
  [SLEEPYHEAD]: [looks("sleepyhead")],
  [DRUMMER]: [looks("drummer")],
  [GOOSE]: [looks("goose")],
  [GOSLING]: [looks("gosling")],
  [ENGINE]: [looks("engine")],
  [FIR]: [looks("sneaky")],
  [SPRIG]: Array.from({ length: 3 }, (_, k) => looks(`sprig-${k}`)),
  [APPLE]: [looks("apple")],
  [ROLLER]: [looks("roller")],
  [ALMOND]: Array.from({ length: 3 }, (_, k) => looks(`almond-${k}`)),
  [SMOKER]: [looks("smoker")],
  [GINGER]: Array.from({ length: ICINGS }, (_, k) => looks(`ginger-${k}`)),
  [BISCUIT]: Array.from({ length: ICINGS }, (_, k) => looks(`biscuit-${k}`)),
};
const ROLLED = [0, 1, 2, 3].map((quarter) => `apple-roll-${quarter}`); // clockwise
const QUARTER = 16; // px a toffee apple rolls each quarter turn
const WAGONS = [0, 1, 2].map((load) => looks(`wagon-${load}`));
const JACKS = ["jester-0", "jester-1", "jester-2", "jester-3", "jester-0-calm", "jester-1-calm"];
const SHAKES = 0.07; // s a rattling box leans to each side
const CAROLERS = Array.from({ length: STEPS }, (_, step) => looks(`caroler-${step}`));
const warned = (name: string) =>
  Array.from({ length: STEPS }, (_, step) => [
    ...looks(`${name}-${step}`),
    `${name}-${step}-2`,
    `${name}-${step}-3`,
  ]); // and its warning, and the jumper's leap
const OWN: Record<number, string[][]> = {
  [SNOWBALLER]: warned("thrower"),
  [JUMPER]: warned("jumper"),
  [CHARGER]: warned("charger"),
  [SHOOTER]: warned("shooter"),
  [ICER]: warned("icer"),
};
const MARCHING = ["grumpy", "blink", "chomp"].map((face) => [0, 1, 2].map((legs) => `${face}-${legs}`));
const LEGS = [1, 0, 2, 0]; // his march: left boot up, down, right up, down
const KEY = [0, 1]; // a turning key's bow: flat, then edge-on
const MOODS = [0, 0, 0, 0, 1, 0, 0, 2, 0, 2, 0, 0, 0, 0, 1, 2]; // the face he makes every quarter second: grumpy, a blink, a snap of the jaw
// A boss's frames, after its art's key prefix (`general.art`): each night's boss bakes all of them.
const WARNING = ["warn-0", "warn-1", "warn-2", "warn-3"]; // he telegraphs
const LEANING = ["lean-0", "lean-1"];
const REELING = ["dizzy-0", "dizzy-1"];
const WAVES = ["calm-0", "calm-0", "calm-1", "calm-2", "calm-1", "calm-2"];
const KEYS = new Map<string, Map<string, string>>(); // `${art}-${frame}`, made once per art, so drawing allocates no string

/** Slot i's look this frame: its own waddle by how tough it is, a nutcracker's march, or the General's stance. */
export function texture(n: Night, i: number, frame: number, calm: boolean, time: number) {
  const { horde, general } = n;
  if (horde.kind[i] === GENERAL) return key(general.art, look(general, time, calm));
  if (horde.kind[i] === CAROLER)
    return CAROLERS[Math.min(STEPS - 1, Math.floor(horde.full[i] / STEP))][frame + (calm ? 2 : 0)];
  const same = (calm ? undefined : acting(n, i, frame, time)) ?? visitor(horde, i, frame, calm, time);
  if (same) return same;
  if (horde.kind[i] in OWN) return own(n, i, frame, calm);
  if (horde.kind[i] === NUTCRACKER) return row(n, i, frame, calm, time);
  return humbug(horde, i)[horde.royal[i] ? frame + (calm ? 2 : 0) : face(n, i, frame, calm, time)];
}

/** One of a marching row: a nutcracker, or a skier on the mountain. */
function row({ horde, place }: Night, i: number, frame: number, calm: boolean, time: number) {
  if (place.ground !== "mountain") return trooper(horde, i, frame, calm, time);
  return SKIERS[i % SKIERS.length][Number(sideways(horde, i))][frame + (calm ? 2 : 0)];
}

/** The look of a visitor, or of a kind that looks the same however tough it is; undefined for every other. */
function visitor(horde: Horde, i: number, frame: number, calm: boolean, time: number) {
  if (horde.kind[i] === JACK) return JACKS[calm ? 4 + frame : leaning(horde.act[i], time)];
  if (horde.kind[i] === SMOKER && !calm && drawing(horde.act[i])) return "smoker-2";
  if (horde.kind[i] === WAGON) return WAGONS[horde.ahead[i] % WAGONS.length][frame + (calm ? 2 : 0)];
  const same: string[][] | undefined = SAME[horde.kind[i]];
  return same?.[i % same.length][frame + (calm ? 2 : 0)];
}

/** A sneaky fir still planted, a hare that leans on its snowball, or a toffee apple on its line; undefined for every other. */
function acting(n: Night, i: number, frame: number, time: number) {
  const { horde } = n;
  if (horde.kind[i] === ROLLER && warns(n, i)) return PUSHING[frame];
  if (horde.kind[i] === FIR && horde.act[i] < WAKE) return napping(horde, i, time);
  return horde.kind[i] === APPLE && horde.act[i] > 0 ? tumbling(horde, i, time) : undefined;
}

/** A toffee apple wobbling, or rolling over and over the way it goes. */
function tumbling({ act }: Horde, i: number, time: number) {
  if (act[i] < WOBBLE) return `apple-wobble-${Math.floor(time / SHAKES) % 2}`;
  if (!rolling(act[i])) return "apple-0";
  return ROLLED[Math.floor((rolled(act[i]) * ROLLS) / QUARTER) % 4];
}

/** A sneaky fir that stands like a tree, peeking now and then, or wide awake at once. */
function napping(horde: Horde, i: number, time: number) {
  if (!asleep(horde, i)) return "sneaky-4";
  return peeks(i, time) ? "sneaky-3" : "sneaky-2";
}

/** The box still, leaning to and fro as it rattles, or the jester out of it. */
function leaning(act: number, time: number) {
  if (popped(act)) return 3;
  return act > 0 && act < RATTLE ? 1 + (Math.floor(time / SHAKES) % 2) : 0;
}

/** Which of a Humbug's `faces` shows: a gape as it is calmed, then its smile; a blink, a shout close to the Wichtel, or its scowl. */
function face({ horde, wichtel: w, won }: Night, i: number, frame: number, calm: boolean, time: number) {
  if (calm) return !won && horde.calm[i] > CALM - GAPES ? 8 : frame + 2; // a win stops the clock the gape runs on
  if ((time + i * 0.37) % WINK < SHUT) return 4 + frame;
  const shouts = Math.floor(time * 3 + i) % 3 === 0 && Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) < NEAR;
  return shouts ? 6 + frame : frame;
}

/** A night's own grump's look: its waddle, its warning before it attacks, a jumper's leap, or calm. */
function own(n: Night, i: number, frame: number, calm: boolean) {
  const { horde } = n;
  const look = OWN[horde.kind[i]][Math.min(STEPS - 1, Math.floor(horde.full[i] / STEP))];
  if (calm) return look[frame + 2];
  if (horde.aloft(i)) return look[5];
  return warns(n, i) ? look[4] : look[frame];
}

/** Whether slot i is about to hop, dash, throw or fire. */
function warns({ horde, wichtel, senders }: Night, i: number) {
  if (horde.kind[i] === JUMPER) return horde.act[i] < CROUCH;
  for (const s of senders) if (s.winding(wichtel, horde, i)) return true;
  return false;
}

/** The texture key of a boss's frame. */
function key(art: string, frame: string) {
  let frames = KEYS.get(art);
  if (!frames) KEYS.set(art, (frames = new Map<string, string>()));
  let k = frames.get(frame);
  if (!k) frames.set(frame, (k = `${art}-${frame}`));
  return k;
}

/** A nutcracker's march, its key turning as a wind-up one stands, or calm. */
function trooper(horde: Horde, i: number, frame: number, calm: boolean, time: number) {
  const turns = !calm && horde.turning(i);
  return soldier(horde, i)[turns ? 4 + cycle(KEY, time, TURN) : frame + (calm ? 2 : 0)];
}

function soldier(horde: Horde, i: number) {
  const cloth = horde.royal[i] ? ROYALS : (horde.wind[i] >= 0 ? WINDS : NUTS)[Number(horde.full[i] >= GUARD)];
  return cloth[(i * 7) % cloth.length][Number(sideways(horde, i))];
}

function humbug({ full, royal }: Horde, i: number) {
  if (royal[i]) return ICE[Math.min(STEPS - 1, Math.floor(full[i] / STEP))];
  const look = HUMBUGS[(i * 7) % LOOKS]; // a stride coprime to LOOKS, so neighbouring slots look different
  return look[Math.min(STEPS - 1, Math.floor(full[i] / STEP))];
}

function sideways({ vx, vy }: Horde, i: number) {
  return Math.abs(vx[i]) > Math.abs(vy[i]);
}

/** The General's texture: each stance moves its own way, and he never stands still. */
function look(general: General, time: number, calm: boolean) {
  if (calm) return cycle(WAVES, time, 0.25);
  if (general.state === "open") return cycle(REELING, time, 0.3);
  if (general.state === "charge") return cycle(LEANING, time, 0.08);
  if (general.state === "telegraph") return cycle(WARNING, time, 0.1);
  if (general.state === "shout") return cycle(WARNING, time, 0.15); // he stomps and roars, unblinking: no attack comes
  return MARCHING[cycle(MOODS, time, 0.25)][cycle(LEGS, time, 0.18)];
}

/** The frame at `time`, each shown `s` seconds. */
function cycle<T>(frames: readonly T[], time: number, s: number) {
  return frames[Math.floor(time / s) % frames.length];
}

/** How wide and tall a boss is painted, on his feet: far more than the body his hits and bumps read. */
export const painted = (art: string) => {
  const [, , wide, tall] = at[`${art}-grumpy-0` as keyof typeof at];
  return { wide, tall };
};
