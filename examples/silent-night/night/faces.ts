import { t } from "../lang";
import { EVOLUTIONS, TOP, isEvolution, isGift, type Evolution, type Tiers, type Upgrade } from "./gifts";

type Card = [string, number, string, string]; // icon, icon scale, name and effect

/** Each upgrade's card but the evolutions'. */
const PLAIN: Record<Exclude<Upgrade, Evolution>, Card> = {
  count: ["cookies", 3, "More cookies", "+1 cookie a throw"],
  power: ["cookie", 3, "Big cookies", "Each cookie calms more"],
  quick: ["mitten", 3, "Quick hands", "Cookies fly more often"],
  aura: ["sparkle", 3, "Glitter aura", "Calms grumps nearby"],
  cane: ["cane", 3, "Candy cane", "Flies out and back, calms all it hits"],
  hug: ["snowball", 3, "Snowball hug", "Lobbed, calms all near where it lands"],
  bells: ["bell", 3, "Jingle bells", "Ring around you: push grumps back"],
  icicle: ["icicle", 3, "Icicle", "Flies on through every grump"],
  toy: ["toy", 3, "Wind-up toy", "Walks to a grump, pops, calms all near"],
  baubles: ["bauble", 3, "Baubles", "Left behind you, pop on grumps"],
  star: ["xmas-star", 3, "Christmas star", "Its beam sweeps round you"],
  reindeer: ["reindeer", 2, "Reindeer", "Gallops through the crowd"],
  scarf: ["scarf", 3, "Warm scarf", "+8 % walk speed"],
  lantern: ["lantern", 3, "Lantern", "Gifts reach farther"],
  sock: ["sock", 3, "Lucky sock", "Grumps may drop 2 crumbs"],
  cocoa: ["mug-big", 2, "Hot cocoa", "+1 mug, one more bump"],
};

/** Each evolution's name and effect; its icon is its gift's. */
const EVOLVED: Record<Evolution, [string, string]> = {
  fight: ["Snowball fight", "3 snowballs a lob"],
  parade: ["Toy parade", "3 toys at once"],
  blizzard: ["Blizzard", "3 icicles a throw"],
  whirl: ["Candy whirl", "2 canes circle you"],
  lights: ["Northern lights", "Wider, calms faster"],
  sleigh: ["Sleigh bells", "Wider ring, pushes more"],
  herd: ["Reindeer herd", "3 gallop abreast"],
  northstar: ["Northern star", "2 longer beams"],
  garland: ["Bauble garland", "Pops harder, drop crumbs"],
};

function evolved(e: Evolution): Card {
  const [icon, scale] = PLAIN[EVOLUTIONS[e][0]];
  return [icon, scale, ...EVOLVED[e]];
}

export const CARDS: Record<Upgrade, Card> = {
  ...PLAIN,
  fight: evolved("fight"),
  parade: evolved("parade"),
  blizzard: evolved("blizzard"),
  whirl: evolved("whirl"),
  lights: evolved("lights"),
  sleigh: evolved("sleigh"),
  herd: evolved("herd"),
  northstar: evolved("northstar"),
  garland: evolved("garland"),
};

/** The line under a card's name: its next tier, "New gift" for a gift not yet taken, "Evolution", nothing for cocoa. */
export function label(u: Upgrade, tiers: Tiers) {
  if (u === "cocoa") return "";
  if (isEvolution(u)) return t("Evolution");
  if (isGift(u) && tiers[u] === 0) return t("New gift");
  return t("Lv {0}/{1}", tiers[u] + 1, TOP);
}

const PAIRS = Object.keys(EVOLUTIONS) as Evolution[];

/** A card's last line: an evolution's pair; on a gift, the partner it evolves with; on a partner not yet taken, the gift it
 * evolves, of two the one at the higher tier. Nothing the night's pool does not hold is named. */
export function hint(u: Upgrade, n: { tiers: Tiers; pool: readonly Upgrade[] }) {
  if (isEvolution(u)) {
    const [gift, partner] = EVOLUTIONS[u];
    return `${t(PLAIN[gift][2])} ${TOP} + ${t(PLAIN[partner][2])}`;
  }
  const open = PAIRS.filter((e) => n.pool.includes(e) && n.tiers[e] === 0);
  const own = open.find((e) => EVOLUTIONS[e][0] === u);
  if (own) {
    const partner = EVOLUTIONS[own][1];
    if (n.tiers[partner] > 0) return t("Evolves at Lv {0}", TOP);
    return n.pool.includes(partner) ? t("Evolves with {0}", PLAIN[partner][2]) : "";
  }
  if (u === "cocoa" || n.tiers[u] > 0) return "";
  const gifts = open.filter((e) => EVOLUTIONS[e][1] === u).map((e) => EVOLUTIONS[e][0]);
  const [best] = gifts.filter((g) => n.tiers[g] > 0).sort((a, b) => n.tiers[b] - n.tiers[a]);
  return best ? t("Evolves {0}", PLAIN[best][2]) : "";
}
