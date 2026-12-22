import type Phaser from "phaser";
import { t } from "../lang";

const COUNT = 500; // ms tonight's crumbs count up onto the total, done before the hut takes input, so a buy never races it

/** The crumbs kept count up from `from` to `to` on `text`. */
export function countUp(text: Phaser.GameObjects.Text, from: number, to: number) {
  text.setText(t("{0} crumbs kept", from));
  text.scene.tweens.addCounter({
    from,
    to,
    duration: COUNT,
    onUpdate: (tween) => text.setText(t("{0} crumbs kept", Math.round(tween.getValue() ?? to))),
  });
}
