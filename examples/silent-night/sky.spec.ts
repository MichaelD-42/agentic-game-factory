import { expect, test } from "@playwright/test";
import "../../tests/game";
import { open } from "./steps";
import type { NightScene } from "./night/scene";
import type { Tiers } from "./night/gifts";

test("a Blizzard and the Northern lights fill the screen, their plain gifts do not, and only a herd shakes the ground", async ({
  page,
}) => {
  await open(page);
  const sky = (own: Partial<Tiers>) =>
    page.evaluate(
      (own) =>
        new Promise<{ gale: boolean; aurora: boolean; shook: boolean; wide: boolean }>((resolve) => {
          const scene = window.game.scene.getScene("night") as NightScene;
          const { night: n, sky } = scene;
          n.safe = n.cookies.wait = n.spawnIn = n.marchIn = 1e9;
          n.joy = -Infinity;
          n.horde.alive.fill(0);
          Object.assign(n.tiers, own);
          const { runs } = n.reindeer;
          let shook = false;
          const look = () => {
            shook ||= scene.juice.shakeX !== 0 || scene.juice.shakeY !== 0;
            if (n.reindeer.runs === runs || n.reindeer.out >= 0) return; // a whole gallop
            window.game.events.off("postrender", look);
            const [gale, aurora] = [sky.gale[0], sky.aurora[0]];
            resolve({
              gale: gale.visible,
              aurora: aurora.visible,
              shook,
              wide: gale.width === scene.scale.width && gale.height === scene.scale.height,
            });
          };
          window.game.events.on("postrender", look);
        }),
      own,
    );
  expect(await sky({ icicle: 5, aura: 5, reindeer: 5 })).toMatchObject({
    gale: false,
    aurora: false,
    shook: false,
  });
  expect(await sky({ blizzard: 1, lights: 1, herd: 1 })).toEqual({
    gale: true,
    aurora: true,
    shook: true,
    wide: true,
  });
});
