import type Phaser from "phaser";
import { t } from "../lang";
import { EVOLUTIONS, TOP, isEvolution, isGift, type Evolution, type Tiers, type Upgrade } from "./gifts";

type Card = [string, string, string]; // icon, name and effect

/** Shows picture `icon` as large as whole pixels let it within `tall` px, and `wide`. */
export const fit = (image: Phaser.GameObjects.Image, icon: string, tall: number, wide = tall * 1.5) => {
  image.setTexture(icon);
  return image.setScale(Math.max(1, Math.floor(Math.min(tall / image.height, wide / image.width))));
};

/** Each upgrade's card but the evolutions'. */
const PLAIN: Record<Exclude<Upgrade, Evolution>, Card> = {
  count: ["cookies", "More cookies", "+1 cookie a throw"],
  power: ["cookie", "Big cookies", "Each cookie calms more"],
  quick: ["icon-mitten", "Quick hands", "Cookies fly more often"],
  aura: ["sparkle", "Glitter aura", "Calms grumps nearby"],
  cane: ["cane", "Candy cane", "Flies out and back, calms all it hits"],
  hug: ["snowball", "Snowball hug", "Lobbed, calms all near where it lands"],
  bells: ["bell", "Jingle bells", "Ring around you: push grumps back"],
  icicle: ["icicle", "Icicle", "Flies on through every grump"],
  pin: ["pin", "Rolling pin", "Rolls out and back, flattens all"],
  toy: ["toy", "Wind-up toy", "Walks to a grump, pops, calms it a lot"],
  baubles: ["bauble", "Baubles", "Left behind you, pop on grumps"],
  star: ["xmas-star", "Christmas star", "Its beam sweeps round you"],
  reindeer: ["reindeer", "Reindeer", "Charges at the crowd"],
  scarf: ["icon-scarf", "Warm scarf", "+8 % walk speed"],
  lantern: ["icon-lantern", "Lantern", "Gifts reach farther"],
  sock: ["icon-sock", "Lucky sock", "Grumps may drop 2 crumbs"],
  cocoa: ["mug-big", "Hot cocoa", "+1 mug, one more bump"],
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
  double: ["Double roll", "One pin rolls each way"],
};

function evolved(e: Evolution): Card {
  return [PLAIN[EVOLUTIONS[e][0]][0], ...EVOLVED[e]];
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
  double: evolved("double"),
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
    return `${t(PLAIN[gift][1])} ${TOP} + ${t(PLAIN[partner][1])}`;
  }
  const open = PAIRS.filter((e) => n.pool.includes(e) && n.tiers[e] === 0);
  const own = open.find((e) => EVOLUTIONS[e][0] === u);
  if (own) {
    const partner = EVOLUTIONS[own][1];
    if (n.tiers[partner] > 0) return t("Evolves at Lv {0}", TOP);
    return n.pool.includes(partner) ? t("Evolves with {0}", PLAIN[partner][1]) : "";
  }
  if (u === "cocoa" || n.tiers[u] > 0) return "";
  const gifts = open.filter((e) => EVOLUTIONS[e][1] === u).map((e) => EVOLUTIONS[e][0]);
  const [best] = gifts.filter((g) => n.tiers[g] > 0).sort((a, b) => n.tiers[b] - n.tiers[a]);
  return best ? t("Evolves {0}", PLAIN[best][1]) : "";
}
