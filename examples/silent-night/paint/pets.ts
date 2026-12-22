import { owl } from "./animals";
import { ramp } from "./brush";
import type { Paint } from "./tones";

// The pets that move into the hut: the enchanted forest's owl on its perch, as its head goes round.

const COAT = ramp("5a3a24 7a5234 a87850 cfa070");

export const PETS: [string, Paint][] = [
  ...[0, 1, 2].map((turn): [string, Paint] => [`pet-owl-${turn}`, owl(COAT, { turn, indoors: true })]),
  ["pet-owl-blink", owl(COAT, { shut: true, indoors: true })],
];
