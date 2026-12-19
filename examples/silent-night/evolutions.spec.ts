import { expect, test } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, shot } from "./steps";
import type { NightScene } from "./night/scene";

test("with the icicle at tier 5 and Quick hands taken the next offer holds Blizzard, which throws three icicles a throw", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":0,"nights":3}'); // Lumi freed: the icicle is in the pool
  await go(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.spawnIn = 1e9;
    night.horde.alive.fill(0);
    night.tiers.icicle = 5;
    night.tiers.quick = 1;
    night.joy = 1e9; // a full bar: the next offer
  });
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  const offer = await page.evaluate(() => [
    ...(window.game.scene.getScene("night") as NightScene).night.offer,
  ]);
  expect(offer).toContain("blizzard");
  const texts = await page.evaluate(() =>
    window.game.scene
      .getScene("cards")
      .children.list.flatMap((c) => ("list" in c ? (c.list as { text?: string }[]) : []))
      .map((o) => o.text)
      .filter(Boolean),
  );
  expect(texts).toEqual(expect.arrayContaining(["Blizzard", "Evolution", "Icicle 5 + Quick hands"]));
  await shot(page, info, "card-blizzard");
  await page.waitForTimeout(400); // the cards ignore input for a moment
  for (let i = 0; i < offer.indexOf("blizzard"); i++) await page.keyboard.press("ArrowRight");
  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.joy = -Infinity; // no more cards once it is taken
  });
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !window.game.scene.isActive("cards"));
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.tiers.blizzard),
  ).toBe(1);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.cookies.wait = 1e9; // only the icicles fly
    night.horde.grump[night.horde.spawnAt(night.wichtel.x + 70, night.wichtel.y)] = 999;
  });
  await page.waitForFunction(
    () =>
      (window.game.scene.getScene("night") as NightScene).night.icicle.out.filter((out) => out >= 0)
        .length === 3,
  );
  await shot(page, info, "blizzard");
});
