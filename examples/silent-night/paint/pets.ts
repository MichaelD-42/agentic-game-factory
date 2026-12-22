import { owl } from "./animals";
import { babyYeti } from "./babyyeti";
import { type Layer, part, ramp } from "./brush";
import { horse } from "./carousel";
import { leaning } from "./faces";
import { PLANKS, REDS, type Paint } from "./tones";

// The pets that move into the hut: the enchanted forest's owl on its perch, as its head goes round, and the
// Christmas market's wooden horse on its rockers.

const COAT = ramp("9fb2d2 c3cede e6edf4 ffffff"); // a snowy owl: a brown one was lost against the brown wall

/** The horse on its rockers, tipped `way`: back, level or forward. */
const rocker =
  (way: number): Paint =>
  (b) => {
    const tip = (x: number) => (way * x) / 9;
    part(b, (l: Layer) => horse(l, [0, -12.5], 1.5, REDS, 0));
    part(b, (l: Layer) => {
      for (let x = -13; x <= 13; x += 0.4)
        l.dot(x, -1.4 - (x / 13) ** 2 * 3 + tip(x), PLANKS[x > 0 ? 3 : 2], 2.2);
    });
  };

export const PETS: [string, Paint][] = [
  ...[0, 1, 2].map((turn): [string, Paint] => [`pet-owl-${turn}`, owl(COAT, { turn, indoors: true })]),
  ...[0, 1, -1].map((way, k): [string, Paint] => [`pet-horse-${k}`, leaning(rocker(way), way * 5)]),
  ...[0, 1, 2, 3].map((turn): [string, Paint] => [`pet-yeti-${turn}`, babyYeti({ turn })]),
  ["pet-yeti-peek", babyYeti({ peek: true })],
  ["pet-owl-blink", owl(COAT, { shut: true, indoors: true })],
];
