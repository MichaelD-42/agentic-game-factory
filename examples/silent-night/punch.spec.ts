import { expect, test } from "@playwright/test";
import "../../tests/game";
import { near, open, shot, wake } from "./steps";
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

test("a boss under a hail of cookies flashes white now and then, but his face shows most of the time", async ({
  page,
}, info) => {
  await open(page);
  await wake(page);
  await near(page);
  await page.waitForTimeout(2500); // his entrance holds the night
  const white = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const { night: n, crowd } = window.game.scene.getScene("night") as NightScene;
        const { images } = crowd as unknown as { images: Phaser.GameObjects.Image[] };
        const { slot } = n.general;
        n.cookies.wait = 1e9;
        let [frames, white] = [0, 0];
        const look = () => {
          if (frames > 0 && images[slot].tintTopLeft === 0x8890a0) white++;
          if (frames++ % 3 === 0) n.horde.hit(slot, 0.01);
          if (frames <= 120) return;
          window.game.events.off("postrender", look);
          resolve(white / 120);
        };
        window.game.events.on("postrender", look);
      }),
  );
  await shot(page, info, "boss");
  expect(white).toBeGreaterThan(0.1);
  expect(white).toBeLessThan(0.5);
});
