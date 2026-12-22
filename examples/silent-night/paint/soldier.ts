import { type C, GOLD, INK, Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { ICE } from "./wear";

// The night's toy soldiers, their boots on y 0: seen from the front, or from the side facing right.

export type Drill = {
  side?: boolean;
  frame?: number;
  calm?: boolean;
  key?: "flat" | "edge"; // a wind-up one's
  gear?: Gear;
  gun?: "hip" | "eye"; // a tin one's popgun
};
/** What sets one soldier of a row apart. */
export type Gear = "plain" | "drum" | "horn" | "bear" | "cane";
export const GEARS: Gear[] = ["plain", "drum", "horn", "bear", "cane"];
type Cloth = { coat: C[]; hat: C[]; badge: C[]; crown?: boolean };
export const CLOTHS: Record<string, Cloth> = {
  nut: { coat: ramp("6a1f20 a8302c d9524a f59a7a"), hat: INK, badge: GOLD },
  green: { coat: ramp("1a3d2a 2a5f3a 4a8f4e 7ab86a"), hat: INK, badge: GOLD },
  blue: { coat: ramp("233a66 3a5f9e 5f8fd0 a4c8ee"), hat: INK, badge: GOLD },
  guard: { coat: ramp("161c28 2b3446 46536e 7383a4"), hat: INK, badge: GOLD },
  royal: { coat: ramp("4a6ca4 7fa3d6 b4d0ec dcecf8"), hat: ICE, badge: SNOWR, crown: true },
  tin: { coat: ramp("1a3d2a 2a5f3a 4a8f4e 7ab86a"), hat: ramp("1a3d2a 2a5f3a 3f8048 6aac5e"), badge: GOLD },
};
const CALM = ramp("b04084 e060a6 f683be fdaed8");
const SKIN = ramp("c27650 e8a77f f6c9a4 ffe2c4");
const TROUSERS = ramp("a9bcd6 dde6f0 ffffff");

function legs(l: Layer, { side, frame = 0 }: Drill) {
  for (const s of [-1, 1]) {
    const lifted = (frame === 1) === s > 0;
    const x = side ? (frame ? s * 1.2 : s * 3) : s * 2.4;
    const up = lifted && !side ? 2 : 0;
    l.box(x - 1, -6, x + 1, -2 - up, TROUSERS[s > 0 ? 2 : 1]);
    l.box(x - 1, -2 - up, x + (side ? 2 : 1), -1 - up, INK[1]);
  }
}

function jaw(l: Layer, x0: number, calm?: boolean) {
  if (calm) l.box(x0 - 1, -11, x0 + 1, -11, hex("8f2a25"));
  else {
    l.box(x0 - 2, -12, x0 + 2, -11, hex("f4efd8")); // the jaw
    l.box(x0, -12, x0, -11, OUT);
  }
}

function face(l: Layer, { side, calm }: Drill) {
  const x0 = side ? 1 : 0;
  l.fill(-4, -18, 4, -11, (x) => pick(SKIN, 0.62 + x / 14));
  for (const x of side ? [2] : [-3, 2]) {
    if (calm) l.box(x, -16, x + 1, -16, OUT);
    else {
      l.box(x, -16, x + 1, -15, OUT);
      l.dot(x + (x < 0 ? 0 : 1), -16, hex("ffffff"));
      l.line([x - 0.5, x < 0 ? -18 : -17], [x + 1.5, x < 0 ? -17 : -18], 1, OUT);
    }
    l.box(x < 0 ? -4 : 3, -14, x < 0 ? -4 : 4, -14, hex(calm ? "ff5f9e" : "f08a7a"));
  }
  if (side) l.box(5, -15, 5, -14, SKIN[1]);
  else l.dot(-0.5, -14, SKIN[0]);
  l.box(x0 - 3, -13, x0 + 3, -13, SNOWR[2]); // his moustache
  l.dot(x0 - 4, -14, SNOWR[2]);
  l.dot(x0 + 4, -14, SNOWR[2]);
  jaw(l, x0, calm);
}

const BEAR = ramp("1c2028 2e343e 454d5a 6a7484");
function shako(l: Layer, { hat, badge, crown }: Cloth, gear: Gear, calm = false) {
  if (gear === "bear") {
    l.ball([0, -23.5], [5.4, 5.6], calm || crown ? hat : BEAR, [0.4, -0.6], { fuzz: 0.25 });
    l.box(-4, -19, 4, -19, OUT);
    if (!crown) l.box(3, -26, 4, -22, badge[2]);
    return;
  }
  if (crown)
    l.fill(-4, -26, 4, -19, (x, v) =>
      v > -23 || Math.abs(((x + 30) % 4) - 2) * 1.5 < v + 26 ? pick(hat, 0.6 + x / 14) : null,
    );
  else {
    l.fill(-4, -25, 4, -19, (x) => pick(hat, 0.6 + x / 10));
    l.box(-4, -25, 4, -25, badge[1]);
    l.ball([0, -26.5], [1.6, 2], badge, [0.4, -0.6]);
  }
  l.ball([0, -22], [1.6, 1.8], badge, [0.4, -0.6]);
  l.box(-5, -19, 5, -19, hat[0]);
}

/** What he plays or carries, over his coat. */
function carried(b: Layer, gear: Gear, side = false, frame = 0) {
  const x = side ? 4 : 0;
  if (gear === "drum")
    part(b, (l) => {
      l.fill(x - 4, -9, x + 4, -4, (p, v) =>
        v < -7.6 || v > -5.4 ? SNOWR[3] : Math.floor(p + v + 40) % 3 === 0 ? GOLD[3] : hex("a8302c"),
      );
      l.line([x - 1, -9], [x - 4, -12 + frame * 2], 1, hex("d9a066"));
      l.line([x + 1, -9], [x + 4, -10 - frame * 2], 1, hex("d9a066"));
    });
  if (gear === "horn")
    part(b, (l) => {
      l.line([x, -11.5], [x + 6, -11.5], 1.4, GOLD[2]);
      l.ball([x + 7.5, -11.5], [1.8, 2.8], GOLD, [0.4, -0.6]);
      l.dot(x + 8, -12, GOLD[0], 1.4);
    });
  if (gear === "cane")
    part(b, (l) => {
      for (let k = 0; k < 14; k++) l.dot(-7, -6 - k, hex(Math.floor(k / 2) % 2 ? "c8423b" : "eef4f8"), 2);
      for (const [p, v] of [
        [-6, -21],
        [-4, -21],
        [-3, -19],
      ])
        l.dot(p, v, hex(p === -4 ? "c8423b" : "eef4f8"), 2);
    });
}

function windUp(l: Layer, bow: "flat" | "edge") {
  l.box(-9, -8, -5, -8, GOLD[1]);
  if (bow === "edge") l.box(-9, -10, -9, -6, GOLD[2]);
  else
    for (const y of [-10.5, -5.5]) {
      l.ball([-9.5, y], [2, 2], GOLD, [0.4, -0.6]);
      l.dot(-10, y, OUT);
    }
}

function popgun(l: Layer, at: "hip" | "eye") {
  const y = at === "hip" ? -7 : -13;
  l.box(-1, y, 8, y + 1, hex("a87850"));
  l.box(-1, y, 8, y, hex("d9a066"));
  l.box(8, y, 9, y + 1, hex(at === "hip" ? "6b4a2c" : "fde68a"));
}

export function soldier(b: Layer, uniform: Cloth, drill: Drill) {
  const { side, frame = 0, calm, key, gun, gear = "plain" } = drill;
  const cloth = calm ? { ...uniform, coat: CALM, hat: CALM } : uniform;
  if (key) part(b, (l) => windUp(l, key));
  part(b, (l) => {
    legs(l, drill);
    l.fill(-5, -11, 5, -5, (x) =>
      Math.abs(x) > (side ? 3.6 : 4.6) ? null : pick(cloth.coat, 0.55 + x / 14),
    );
    if (!side) {
      for (const y of [-9, -7]) l.box(-2, y, 1, y, GOLD[2]);
      for (const s of [-1, 1]) {
        const swing = frame === (s > 0 ? 1 : 0) ? 1 : 0;
        l.box(s * 5.5 - 0.5, -10, s * 5.5 + 0.5, -6 - swing, cloth.coat[s > 0 ? 2 : 1]);
        l.box(s * 5.5 - 0.5, -10, s * 5.5 + 0.5, -10, GOLD[2]);
        l.box(s * 5.5 - 0.5, -5 - swing, s * 5.5 + 0.5, -5 - swing, SNOWR[3]);
      }
    } else {
      const swing = frame ? 0 : 2;
      l.line([0, -10], [swing, -6], 2, cloth.coat[1]);
      l.box(swing - 0.5, -5, swing + 0.5, -5, SNOWR[3]);
    }
    face(l, drill);
  });
  if (gear === "bear")
    part(b, (l) =>
      l.fill(-4, -13, 5, -6, (x, v) =>
        Math.abs(x - (side ? 1 : 0)) < 4.4 - (v + 13) * 0.5 ? SNOWR[Math.round(x) % 2 ? 3 : 2] : null,
      ),
    );
  part(b, (l) => shako(l, cloth, gear, calm));
  carried(b, gear, side, frame);
  if (gun) part(b, (l) => popgun(l, gun));
}
