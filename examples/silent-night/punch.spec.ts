import { expect, test } from "@playwright/test";
import "../../tests/game";
import { open, shot } from "./steps";
import type { NightScene } from "./night/scene";
import type { Punch } from "./night/punch";

test("a cookie makes a grump wobble and stand still again, and however many smile, at most 24 hearts rise", async ({
  page,
}, info) => {
  await open(page);
  const seen = await page.evaluate(
    () =>
      new Promise<{ wobbled: boolean; still: boolean; hearts: number }>((resolve) => {
        const { night: n, crowd } = window.game.scene.getScene("night") as NightScene;
        const { images, punch } = crowd as unknown as { images: Phaser.GameObjects.Image[]; punch: Punch };
        n.safe = 1e9;
        n.joy = -Infinity;
        n.cookies.wait = 1e9;
        const { horde } = n;
        for (let k = 0; k < 60; k++)
          horde.spawnAt(n.wichtel.x + 60 + (k % 10) * 12, n.wichtel.y - 50 + Math.floor(k / 10) * 20);
        const i = horde.alive.findIndex((_, i) => horde.grumpy(i));
        let [frames, wobbled, still, hearts] = [0, false, false, 0];
        const look = () => {
          frames++;
          if (frames === 3) {
            horde.grump[i] = horde.full[i] = 9;
            horde.hit(i, 1);
          }
          if (frames > 3 && frames < 12) wobbled ||= images[i].scaleY !== 1;
          if (frames === 60) {
            still = images[i].scaleX === 1 && images[i].scaleY === 1;
            for (let j = 0; j < horde.alive.length; j++) if (horde.grumpy(j)) horde.hit(j, 99);
          }
          if (frames > 60) hearts = Math.max(hearts, punch.hearts.filter((h) => h.visible).length);
          if (frames < 70) return;
          window.game.events.off("postrender", look);
          resolve({ wobbled, still, hearts });
        };
        window.game.events.on("postrender", look);
      }),
  );
  expect(seen).toEqual({ wobbled: true, still: true, hearts: 24 });
  await shot(page, info, "hearts");
});
