import type Phaser from "phaser";
import { cobbles } from "./cobbles";
import { FLOORS, floor } from "./floor";
import { moss } from "./moss";
import type { Place } from "./places";
import { piste } from "./piste";
import { snow } from "./snow";
import { tiles } from "./tiles";

const KEYS = {
  woods: "snow",
  village: "lanes",
  forest: "moss",
  lake: "lake",
  market: "cobbles",
  bakery: "bakery",
  mountain: "piste",
  factory: FLOORS[0],
  castle: "castle",
};

/** The texture key of `ground`'s tile, painted the first time it is needed: all of them at the start cost over a second. */
export function ground(scene: Phaser.Scene, ground: Place["ground"] = "woods") {
  const key = KEYS[ground];
  if (scene.textures.exists(key)) return key;
  if (ground === "factory") floor(scene);
  else if (ground === "bakery") tiles(scene, key);
  else if (ground === "forest") moss(scene, key);
  else if (ground === "market") cobbles(scene, key);
  else if (ground === "mountain") piste(scene, key);
  else snow(scene, key, ground);
  return key;
}
