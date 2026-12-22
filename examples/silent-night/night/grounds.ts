import type Phaser from "phaser";
import { FLOORS, floor } from "./floor";
import type { Place } from "./places";
import { snow } from "./snow";
import { tiles } from "./tiles";

const KEYS = {
  woods: "snow",
  village: "lanes",
  lake: "lake",
  bakery: "bakery",
  factory: FLOORS[0],
  castle: "castle",
};

/** The texture key of `ground`'s tile, painted the first time it is needed: all six at the start cost over a second. */
export function ground(scene: Phaser.Scene, ground: Place["ground"] = "woods") {
  const key = KEYS[ground];
  if (scene.textures.exists(key)) return key;
  if (ground === "factory") floor(scene);
  else if (ground === "bakery") tiles(scene, key);
  else snow(scene, key, ground);
  return key;
}
