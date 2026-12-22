// The balance sim's child, test code only.
import { skilled, type Bot } from "./bot";
import { random } from "./random";

const DAWDLE = 0.4; // s at least the clumsy player holds a direction, and up to 0.3 s more
const ASTRAY = 0.2; // how often it is a wrong one

/** A child's hands: the skilled player's choices, but late and one in five of them wrong. */
export function clumsy(seed: number): Bot {
  const bot = skilled();
  const rand = random(seed);
  let until = 0;
  let way: ReturnType<Bot> = [0, 0];
  return (n) => {
    const wanted = bot(n); // each step, as he keeps an eye on what comes
    if (n.clock < until) return way;
    until = n.clock + DAWDLE + rand() * 0.3;
    const angle = rand() * Math.PI * 2;
    way = rand() < ASTRAY ? [Math.cos(angle), Math.sin(angle)] : [...wanted];
    return way;
  };
}
