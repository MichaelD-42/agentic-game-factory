import { type At, GOLD, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM } from "./faces";

const FUR = ramp("4a2f20 6e4830 94684a b88a62 d8b088");
const CANDY = ramp("8a1c20 c8303a e8584e");
const HORN = ramp("9a6a40 e4bc84");

/** The reindeer's head, `dx` and `dy` px from where it sits on the body. */
export function head(b: Layer, dx: number, dy: number) {
  for (const s of [0, 1])
    part(b, (l) => {
      const [x, y] = [15 + s * 5 + dx, -33 + dy];
      l.line([x, y], [x - 4, y - 8], 2, HORN[s]);
      l.line([x - 2, y - 4], [x + 3, y - 8], 1.6, HORN[s]);
      l.line([x - 4, y - 8], [x - 8, y - 9], 1.6, HORN[s]);
    });
  part(b, (l) => {
    l.ball([12 + dx, -31 + dy], [3.4, 1.8], FUR, FROM);
    l.ball([19 + dx, -29 + dy], [6.6, 5.4], FUR, FROM);
    l.ball([24 + dx, -26.5 + dy], [4.2, 3.2], ramp("b88a62 d8b088 f0dcc0"), FROM);
    l.box(20 + dx, -31 + dy, 21 + dx, -29 + dy, OUT);
    l.dot(21 + dx, -31 + dy, hex("ffffff"));
  });
  part(b, (l) => l.ball([28 + dx, -28 + dy], [2.6, 2.6], ramp("a01c20 e8303a ff8a7a"), FROM));
}

function legs(b: Layer, stretched: boolean) {
  const joints: [At, At, At][] = stretched
    ? [
        [
          [-10, -13],
          [-17, -8],
          [-21, -3],
        ],
        [
          [-7, -12],
          [-12, -6],
          [-17, -1],
        ],
        [
          [9, -13],
          [16, -9],
          [21, -4],
        ],
        [
          [6, -12],
          [13, -6],
          [17, -1],
        ],
      ]
    : [
        [
          [-10, -13],
          [-8, -7],
          [-3, -3],
        ],
        [
          [-7, -12],
          [-10, -5],
          [-6, 0],
        ],
        [
          [9, -13],
          [11, -7],
          [6, -3],
        ],
        [
          [6, -12],
          [4, -6],
          [8, 0],
        ],
      ];
  joints.forEach(([hip, knee, hoof], k) =>
    part(b, (l) => {
      l.line(hip, knee, 4, FUR[k % 2 ? 2 : 0]);
      l.line(knee, hoof, 3, FUR[k % 2 ? 2 : 0]);
      l.ball(hoof, [2, 1.8], [OUT]);
    }),
  );
}

/** Santa's reindeer in full gallop to the right, its legs gathered or stretched. */
export const deer = (stretched: boolean) => (b: Layer) => {
  legs(b, stretched);
  part(b, (l) => l.ball([-15, -20], [3, 3], SNOWR, FROM, { fuzz: 0.2 }));
  part(b, (l) => {
    l.ball([-1, -17], [14, 7.4], FUR, FROM);
    l.ball([0, -12.5], [9, 2.6], ramp("d8b088 f0dcc0"), FROM);
    l.line([10, -20], [16, -27], 7, FUR[2]);
  });
  part(b, (l) => {
    l.fill(-6, -25, 3, -13, (x, y) => (y > -24 + (x + 1.5) ** 2 / 14 ? pick(CANDY, 0.65 + x / 18) : null));
    l.line([-6, -13], [3, -13], 1.4, GOLD[3]);
  });
  head(b, 0, 0);
  part(b, (l) => {
    l.line([10, -19], [17, -23], 2.4, CANDY[1]);
    l.ball([15, -18], [2.2, 2.2], GOLD, FROM);
  });
};
