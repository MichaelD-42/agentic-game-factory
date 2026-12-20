import { CROUCH } from "./acts";
import type { General } from "./general";
import {
  CALM,
  CAROLER,
  CHARGER,
  GENERAL,
  GOLDEN,
  ICER,
  JUMPER,
  NUTCRACKER,
  SHOOTER,
  SNOWBALLER,
  type Horde,
} from "./horde";
import { LOOKS, STEPS } from "./humbugs";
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
const SOLDIERS = ["nut", "nut-side", "guard", "guard-side"];
const NUTS = SOLDIERS.map(looks);
const WINDS = SOLDIERS.map((key) => [...looks(`wind-${key}`), `wind-${key}-turn-0`, `wind-${key}-turn-1`]); // and the key turning
const ROYALS = ["royal", "royal-side"].map((key) => [
  ...looks(`wind-${key}`),
  `wind-${key}-turn-0`,
  `wind-${key}-turn-1`,
]); // the castle's Guards, always wind-up ones
const ICE = Array.from({ length: STEPS }, (_, step) => looks(`ice-humbug-${step}`));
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
const GOLD = looks("golden");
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
  if (horde.kind[i] === GOLDEN) return GOLD[frame + (calm ? 2 : 0)];
  if (horde.kind[i] in OWN) return own(n, i, frame, calm);
  if (horde.kind[i] === NUTCRACKER) return trooper(horde, i, frame, calm, time);
  return humbug(horde, i)[horde.royal[i] ? frame + (calm ? 2 : 0) : face(n, i, frame, calm, time)];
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
  if (horde.royal[i]) return ROYALS[sideways(horde, i) ? 1 : 0];
  return (horde.wind[i] >= 0 ? WINDS : NUTS)[(sideways(horde, i) ? 1 : 0) + (horde.full[i] >= GUARD ? 2 : 0)];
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
