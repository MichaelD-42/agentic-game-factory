import type { Night } from "./night";

export const GUESTS = 8; // a party's grumps: more would hide the ones still grumpy
const ASIDE = 64; // px a gathering keeps from a house and a sleigh
const SWAY = 0.35; // radians a second the dancers' circle turns
const RING = 27; // px from its middle, half as far up and down
const BEAT = 2.2; // hops a second, all together
const HOP = 5; // px they hop
const SIDES = 38; // px each snowball team stands from the middle
const RANK = 13; // px between two of a team
const VOLLEY = 1.6; // s from one throw of a guest to its next
export const FLIGHT = 0.6; // of a volley, the ball is in the air
const TRAIN = 0.34; // radians between two guests of the conga line
const LEAD = 0.55; // radians a second its first one leads on
const EIGHT = [58, 24]; // px its figure of eight reaches along and down
const HAUL = 2.4; // s a guest takes to fetch snow and bring it
export const RAISED = 14; // s until their snowman stands, and they dance round it
const FAR = 46; // px out they fetch the snow
const NEAR = 15;
const TAU = Math.PI * 2;

/** What calmed grumps do together: the prop in their middle, if any, where guest `k` belongs `t` s after it began, and
 * how high it hops. `out` is filled, never made anew. */
export type Gathering = {
  name: "dance" | "fight" | "campfire" | "conga" | "snowman";
  prop: "tree" | "fire" | "snowman" | undefined;
  spot: (out: { x: number; y: number }, k: number, t: number) => void;
  hop: (k: number, t: number) => number;
};

const bounce = (k: number, t: number) => Math.abs(Math.sin(t * Math.PI * BEAT + (k % 2))) * HOP;

const circle: Gathering["spot"] = (out, k, t) => {
  const turn = (k / GUESTS) * TAU + t * SWAY;
  out.x = Math.cos(turn) * RING;
  out.y = (Math.sin(turn) * RING) / 2;
};

/** How far guest `k` is into its throw, 0 to 1; the two teams throw by turns. */
export const volley = (k: number, t: number) => (t / VOLLEY + (k % 2) / 2 + k * 0.13) % 1;

/** How far guest `k` is into fetching snow: under a half on its way out, over it on its way back with a ball. */
export const haul = (k: number, t: number) => (t / HAUL + k * 0.37) % 1;

/** One after the other: no two parties of a night in a row are the same. */
export const GATHERINGS: readonly Gathering[] = [
  { name: "dance", prop: "tree", spot: circle, hop: bounce },
  {
    name: "fight",
    prop: undefined,
    spot: (out, k) => {
      const back = Math.floor(k / 2);
      out.x = (k % 2 ? 1 : -1) * (SIDES + (back % 2) * 9);
      out.y = (back - 1.5) * RANK;
    },
    hop: (k, t) => (volley(k, t) < 0.15 ? 4 : 0),
  },
  {
    name: "campfire",
    prop: "fire",
    spot: (out, k, t) => {
      const turn = Math.PI * (1.15 - (1.3 * (k + 0.5)) / GUESTS); // open to the front, so nobody hides the fire
      out.x = Math.cos(turn) * RING * 1.3 + Math.round(Math.sin(t * 2.6) * 1.4); // they sway as they sing
      out.y = -Math.sin(turn) * RING * 0.55;
    },
    hop: () => 0,
  },
  {
    name: "conga",
    prop: undefined,
    spot: (out, k, t) => {
      const turn = t * LEAD - k * TRAIN;
      out.x = Math.sin(turn) * EIGHT[0];
      out.y = Math.sin(turn * 2) * EIGHT[1];
    },
    hop: (k, t) => Math.max(0, Math.sin(t * 8 - k * 0.9)) * HOP, // a wave runs down the line
  },
  {
    name: "snowman",
    prop: "snowman",
    spot: (out, k, t) => {
      if (t > RAISED) return circle(out, k, t);
      const turn = (k / GUESTS) * TAU;
      const far = NEAR + (FAR - NEAR) * Math.sin(haul(k, t) * Math.PI);
      out.x = Math.cos(turn) * far;
      out.y = Math.sin(turn) * far * 0.55;
    },
    hop: (k, t) => (t > RAISED ? bounce(k, t) : 0),
  },
];

/** Whether a gathering at (x, y) would stand in the way of a house, a sleigh or the sauna. */
export function blocked({ chimney: c, sauna: s }: Night, x: number, y: number) {
  if (s.stands && Math.hypot(x - s.x, y - s.y) < ASIDE) return true;
  for (let k = 0; k < c.delivered; k++) if (Math.hypot(x - c.doneX[k], y - c.doneY[k]) < ASIDE) return true;
  return c.lit && (Math.hypot(x - c.x, y - c.y) < ASIDE || Math.hypot(x - c.sleighX, y - c.sleighY) < ASIDE);
}
