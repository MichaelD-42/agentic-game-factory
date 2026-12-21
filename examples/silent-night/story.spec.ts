import { expect, test } from "@playwright/test";
import "../../tests/game";
import { shot } from "./steps";
import type { Story } from "./night/story";

// The stage is drawn at double size: on the narrowest phone as on a wide one, whoever stands still stands whole in the view;
// an upright phone's caption is twice as big and stays clear of the hint under it.
for (const [width, height] of [
  [960, 540],
  [320, 568],
])
  for (const story of ["intro", "ending"])
    test(`the ${story}'s figures stand whole in a ${width}x${height} view once they have arrived`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width, height });
      await page.goto("/examples/silent-night/");
      await page.waitForFunction(() => window.game?.scene.isActive("menu"));
      await page.evaluate((story) => {
        window.game.scene.stop("menu").start(story);
      }, story);
      await page.waitForFunction((story) => window.game.scene.isActive(story), story);
      for (let beat = 1; beat <= 5; beat++) {
        await page.waitForTimeout(2300);
        await shot(page, info, `${story}-${width}-${beat}`);
        const out = await page.evaluate((story) => {
          const scene = window.game.scene.getScene(story) as Story;
          const stage = scene.children.list.filter((o) => "list" in o).at(-1) as Phaser.GameObjects.Container;
          const moving = new Set(scene.tweens.getTweens().flatMap((tween) => tween.targets as unknown[]));
          const words = scene.caption.getBounds();
          const hint = (scene as unknown as { hint: Phaser.GameObjects.Text }).hint.getBounds();
          const upright = scene.scale.height > scene.scale.width;
          const cut =
            words.left < 0 ||
            words.right > scene.scale.width ||
            words.bottom > hint.top ||
            hint.bottom > scene.scale.height ||
            scene.caption.scaleX !== (upright ? 2 : 1)
              ? [scene.caption.text]
              : [];
          const lost = (stage.list as Phaser.GameObjects.Image[])
            .filter(
              (o) =>
                o.type === "Image" && o.visible && !/^(fir|shadow)/.test(o.texture.key) && !moving.has(o),
            )
            .filter((o) => {
              const b = o.getBounds();
              return b.left < 0 || b.right > scene.scale.width || b.top < 0;
            })
            .map((o) => `${o.texture.key} ${o.frame.name} at ${o.x}`);
          return [...cut, ...lost];
        }, story);
        expect(out).toEqual([]);
        if (beat < 5) await page.keyboard.press("Space");
      }
    });
