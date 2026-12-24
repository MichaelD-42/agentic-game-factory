import { t } from "../lang";
import type Phaser from "phaser";
import { carve } from "../night/board";
import { STYLE } from "../night/sleepy";
import { freed } from "./elves";
import { first } from "./nights";
import type { Stash } from "./perks";
import { ICED } from "./road";
import { kept } from "./stash";
import { UPRIGHT } from "../view";

const HOLD = 5000; // ms a game is held until letting go asks to erase it: a grown-up's reset
export const GAP = 6; // px between two entries
const CARD = { w: 88, h: 104 }; // side by side
const ROW = { w: 272, h: 76 }; // on an upright phone, one under the other
const PICTURE = 38; // px from a card's top, or a row's left edge and its top, to its picture's middle

/** Where the three games' cards go, from their first's top middle: a row's top or a column's, and how tall they are together. */
export function cards(upright: boolean, count: number) {
  const { w, h } = upright ? ROW : CARD;
  const at = (i: number): [number, number] =>
    upright ? [0, i * (h + GAP)] : [(i - (count - 1) / 2) * (w + GAP), 0];
  return { w, h, at, tall: (upright ? count : 1) * (h + GAP) };
}

/** How hard a game's latest night is. */
function difficulty(stash?: Stash) {
  if (!stash) return "Empty";
  if (stash.cosy) return "Cosy";
  return stash.frost & (1 << first(stash.won)) ? "Frost" : "Merry";
}

/** Whether a grown-up typed the word that empties game `n`. */
export function confirmed(n: number) {
  const said = prompt(
    t("Erase Game {0} for good? Its crumbs, elves and equipment are gone then. Type YES to erase it.", n + 1),
  );
  return said?.trim().toUpperCase() === t("YES");
}

/** What game `n` has gathered. */
export function summary(n: number) {
  const { crumbs, won } = kept(n);
  const elves = freed(won);
  return elves === 0
    ? t("{0} crumbs kept", crumbs)
    : t(`{0} crumbs kept, {1} ${elves > 1 ? "elves" : "elf"} free`, crumbs, elves);
}

/** What Game `n`'s card shows at (x, y), its top middle: its latest night as the map has it and its difficulty, or that it is
 * empty. */
export function face(scene: Phaser.Scene, [x, y]: [number, number], n: number, stash?: Stash) {
  const upright = scene.scale.height > scene.scale.width * UPRIGHT;
  const mode = difficulty(stash);
  const middle = upright ? x + PICTURE : x;
  const line = (text: string, low: number, color: string) =>
    scene.add
      .text(middle, y + low, text, { ...STYLE, color })
      .setFontSize(upright ? 16 : 8)
      .setOrigin(0.5);
  const name = line(t("Game {0}", n + 1), upright ? 26 : 82, "#eef4f8");
  const rest: Phaser.GameObjects.GameObject[] = [
    line(t(mode), upright ? 50 : 94, mode === "Frost" ? "#cfeaff" : "#fde68a"),
  ];
  if (!stash) return { name, rest };
  const picture = scene.add
    .image(upright ? x - ROW.w / 2 + PICTURE + 4 : x, y + PICTURE + 1, `room-place-${first(stash.won)}`)
    .setTint(mode === "Frost" ? ICED : 0xffffff);
  return { name, rest: [...rest, picture] };
}

/** A tap on `frame`, let go on it, does `tap`; one held long enough turns its `plank` red and does `erase` once let go, as a
 * dialog opened under a finger would swallow its letting go. */
export function press(
  frame: Phaser.GameObjects.Rectangle,
  plank: Phaser.GameObjects.Image,
  tap: () => void,
  erase?: () => void,
) {
  const { width, height, scene } = frame;
  let timer: Phaser.Time.TimerEvent | undefined; // while pressed
  let ripe = false;
  const cool = () => {
    timer?.remove();
    timer = undefined;
    if (ripe) carve(plank, width, height);
    ripe = false;
  };
  frame.on("pointerdown", () => {
    cool();
    timer = scene.time.delayedCall(HOLD, () => {
      if (!erase) return;
      ripe = true;
      carve(plank, width, height, "red");
    });
  });
  frame.on("pointerout", cool);
  frame.on("pointerup", () => {
    if (!timer) return; // pressed on the screen before
    const act = ripe && erase ? erase : tap;
    cool();
    act();
  });
}
