import type Phaser from "phaser";
import type { Route } from "./route";

const TAP = 10; // px a finger may slip and still tap
const EASE = 260; // ms the road takes to bring a place into view

/** Moves the road under the finger, or to a place asked for, and tells a tap from a drag. */
export class Scroll {
  private readonly scene: Phaser.Scene;
  private readonly road: Phaser.GameObjects.Container;
  private readonly way: Route;
  private from = -1; // where along the road the finger went down; -1 while none has here
  private start = 0; // and where the road was
  private moved = 0;

  constructor(scene: Phaser.Scene, road: Phaser.GameObjects.Container, way: Route) {
    [this.scene, this.road, this.way] = [scene, road, way];
    const along = way.tall ? "y" : "x";
    scene.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      scene.tweens.killTweensOf(road);
      [this.from, this.start, this.moved] = [pointer[along], road[along], 0];
    });
    scene.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown || this.from < 0) return;
      const by = pointer[along] - this.from;
      this.moved = Math.max(this.moved, Math.abs(by));
      if (this.moved >= TAP)
        road[along] = Math.round(Math.min(way.ends[1], Math.max(way.ends[0], this.start + by)));
    });
  }

  /** Does `act` once `target` is tapped: a finger that drags, or went down before this screen, does nothing. */
  tap(target: Phaser.GameObjects.GameObject, act: () => void) {
    target.setInteractive({ useHandCursor: true }).on("pointerup", () => {
      if (this.from >= 0 && this.moved < TAP) act();
    });
  }

  /** Brings night k's place into view, at once or eased. */
  show(k: number, now = false) {
    const to = this.way.shift(k);
    const along = this.way.tall ? "y" : "x";
    this.scene.tweens.killTweensOf(this.road);
    if (now) this.road[along] = to;
    else this.scene.tweens.add({ targets: this.road, [along]: to, duration: EASE, ease: "Sine.easeOut" });
  }
}
