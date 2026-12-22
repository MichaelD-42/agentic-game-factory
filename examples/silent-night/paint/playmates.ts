import { type C, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM, ICY, PLANKS, type Paint, REDS, TIN } from "./tones";

// The teddy and its belt, and the castle's guards off duty at their game, for the background's little scenes, each standing on (0, 0).

type Picture = [key: string, paint: Paint, scale?: number];
const SKIN = ramp("c88a62 eab48c fbd4b0");
const FUR = ramp("5c3822 8a5a34 b07c4c d0a070");

/** A teddy: upright, waving a paw as it dusts itself off, sprawled in the snow, or climbing. */
const bear =
  (act: "sit" | "dust" | "flat" | "climb"): Paint =>
  (b) => {
    const [x, y] = act === "flat" ? [7, -4] : [0, -13];
    for (const s of [-1, 1]) part(b, (l) => l.ball([x + s * 4.4, y - 4], [2.2, 2.2], FUR, FROM));
    part(b, (l) => {
      if (act === "flat") {
        l.ball([-3, -4], [6, 4], FUR, FROM);
        for (const s of [-1, 1]) l.ball([-9, -4 + s * 3], [2.4, 1.9], FUR, FROM);
      } else {
        l.ball([0, -5], [5.4, 5], FUR, FROM);
        for (const s of [-1, 1]) l.ball([s * 4, -1.6], [2.4, 1.9], FUR, FROM);
        const hands = { sit: [-5, -5], dust: [-4, -9], climb: [-14, -14], flat: [0, 0] }[act];
        for (const [k, s] of [-1, 1].entries()) l.line([s * 4, -8], [s * 7, hands[k]], 2.8, FUR[2]);
      }
    });
    part(b, (l) => {
      l.ball([x, y], [5.4, 4.8], FUR, FROM);
      if (act !== "climb") l.ball([x, y + 1.6], [2.2, 1.6], [hex("e8bc8a"), hex("fbe2c0")], FROM);
    });
    if (act === "climb") return;
    for (const s of [-2.2, 2.2]) {
      if (act === "flat") b.line([x + s - 0.8, y - 1.6], [x + s + 0.8, y], 1, OUT);
      else b.ball([x + s, y - 1], [0.9, 1.2], [OUT]);
    }
    b.dot(x, y + 1, OUT, 1.4);
    if (act !== "flat")
      part(b, (l) => {
        for (const s of [-1, 1]) l.ball([s * 2, -8], [1.8, 1.3], REDS, FROM);
      });
  };
/** A short belt on legs, its tread at `step`, toys' shadows gone round. */
const conveyor =
  (step: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (const x of [-22, 20]) l.box(x, -12, x + 2, 0, TIN[1]);
    });
    part(b, (l) => {
      l.fill(-27, -17, 27, -9, (x, y) => {
        const u = Math.max(0, Math.abs(x) - 23) / 4;
        if (Math.hypot(u, (y + 13) / 4) > 1) return null;
        return y < -14.6
          ? (Math.floor(x) + 60 - step * 2) % 6 < 1
            ? TIN[3]
            : TIN[1]
          : pick(TIN, 0.25 - (y + 9) / 40);
      });
      for (const x of [-21, -7, 7, 21]) l.ball([x, -12], [2.4, 2.4], TIN, FROM);
    });
  };

/** An ice guard off duty, his hat askew: he crouches over the game, puts a stick in the snow, cheers, or stands as if nothing were. */
const guard =
  (act: "ponder" | "draw" | "cheer" | "stand"): Paint =>
  (b) => {
    const coat = ramp("4a6ca4 7fa3d6 b4d0ec dcecf8");
    const low = act === "ponder" || act === "draw" ? 3 : 0;
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.box(s * 2.6 - 1.2, -6 + low, s * 2.6 + 1.2, -2, SNOWR[2]);
        l.box(s * 2.6 - 1.2, -2, s * 2.6 + 1.6, 0, OUT);
      }
      l.fill(-5, -13 + low, 5, -5 + low, (x) => pick(coat, 0.6 + x / 14));
      for (const y of [-11, -8]) l.box(-1, y + low, 0.6, y + low, SNOWR[4]);
    });
    part(b, (l) => {
      const arms = { ponder: [[-7, -6], [5, -12]], draw: [[-7, -6], [11, -3]], cheer: [[-8, -20], [8, -20]], stand: [[-6, -6], [6, -6]] }[act]; // prettier-ignore
      for (const [k, [x, y]] of arms.entries()) {
        l.line([(k ? 1 : -1) * 4.6, -11 + low], [x, y], 2.4, coat[k ? 2 : 1]);
        l.ball([x, y], [1.5, 1.5], SNOWR);
      }
      if (act === "draw") l.line([11, -3], [15, 0], 1.2, PLANKS[2]);
    });
    part(b, (l) => {
      l.fill(-4.4, -20 + low, 4.4, -12 + low, (x) => pick(SKIN, 0.6 + x / 14));
      for (const x of [-1.4, 2.6]) {
        if (act === "cheer") l.box(x - 0.8, -17, x + 0.8, -17, OUT);
        else l.box(x - 0.4, -17 + low, x + 0.4, -16 + low, OUT);
      }
      for (const x of [-3, 4]) l.dot(x, -14.6 + low, hex("ff9aa8"), 1.4);
      l.box(-2.6, -14 + low, 3.6, -13.4 + low, SNOWR[4]); // his moustache
    });
    part(b, (l) => {
      const tilt = act === "stand" ? 0 : 0.18;
      l.fill(-6, -29 + low, 7, -19 + low, (x, y) => {
        const u = x - (y + 20 - low) * -tilt;
        return Math.abs(u) > 4.6 || (y < -26 + low && Math.abs(((u + 30) % 3) - 1.5) * 2.4 > y + 29 - low)
          ? null
          : pick(ICY, 0.55 + u / 14);
      });
      l.box(-5.4, -20 + low, 5.4, -19 + low, coat[0]);
    });
  };
/** Noughts and crosses scratched in the snow, `moves` of them made; the last three noughts win. */
const MOVES: [number, number, C][] = [
  [0, 0, 0x2c5aa0],
  [-1, -1, 0xb03040],
  [1, -1, 0x2c5aa0],
  [-1, 0, 0xb03040],
  [-1, 1, 0x2c5aa0],
];
const board =
  (moves: number): Paint =>
  (b) => {
    const line = hex("3a5688");
    for (const s of [-1, 1]) {
      b.line([s * 5, -19], [s * 5, 0], 1.4, line);
      b.line([-15, -9.5 + s * 3.4], [15, -9.5 + s * 3.4], 1.4, line);
    }
    MOVES.slice(0, moves).forEach(([col, row, tone], k) => {
      const [x, y] = [col * 10, -9.5 + row * 6.6];
      if (k % 2) for (const s of [-1, 1]) b.line([x - 2.6, y - s * 2], [x + 2.6, y + s * 2], 1.6, tone);
      else for (let a = 0; a < 6.3; a += 0.15) b.dot(x + Math.cos(a) * 3, y + Math.sin(a) * 2.2, tone, 1.6);
    });
    if (moves === 5) b.line([-14, 0], [14, -19], 1.4, hex("f472b6"));
  };

export const PLAYMATES: Picture[] = [
  ...[0, 1].map((k): Picture => [`conveyor-${k}`, conveyor(k), 1.3]),
  ...(["sit", "dust", "flat", "climb"] as const).map((act): Picture => [`bear-${act}`, bear(act)]),
  ...(["ponder", "draw", "cheer", "stand"] as const).map((act): Picture => [
    `offduty-${act}`,
    guard(act),
    1.15,
  ]),
  ...[0, 1, 2, 3, 4, 5].map((n): Picture => [`oxo-${n}`, board(n), 1.2]),
];
