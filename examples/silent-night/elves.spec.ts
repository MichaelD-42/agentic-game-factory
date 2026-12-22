import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hut, hutWith, open, shot, win } from "./steps";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";
import { nth } from "./home/nights";

const pool = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.pool);

test("the first won night frees Elf Aino: she stays in the hut across a reload, and her snowball hug joins the pool", async ({
  page,
}) => {
  await open(page);
  expect(await pool(page)).not.toContain("hug");
  await win(page);
  await page.reload(); // a won night is saved
  await hut(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).elves)).toEqual([
    "Aino",
  ]);
  await go(page);
  expect(await pool(page)).toContain("hug");
});

test("winning night 2 frees Elf Eetu: he joins Aino in the hut, and his jingle bells join the pool", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":1,"met":1}');
  await go(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).played)).toBe(1);
  expect(await pool(page)).not.toContain("bells");
  await win(page);
  await page.reload(); // a won night is saved
  await hut(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).elves)).toEqual([
    "Aino",
    "Eetu",
  ]);
  await page.waitForTimeout(1500); // "Eetu moved in!" gives way to his lines
  await shot(page, info, "hut-eetu");
  await go(page);
  expect(await pool(page)).toContain("bells");
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.offer.push("bells"); // a level-up offering his card: the scene opens the cards for any open offer
  });
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(400); // the cards fade in
  await shot(page, info, "card-bells");
});

test("winning the lake frees Elf Lumi: she joins Aino and Eetu in the hut, and her icicle joins the pool", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":"lake","met":2}');
  await go(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).played)).toBe(
    nth("lake"),
  );
  expect(await pool(page)).not.toContain("icicle");
  await win(page);
  await page.reload(); // a won night is saved
  await hut(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).elves)).toEqual([
    "Aino",
    "Eetu",
    "Lumi",
  ]);
  await page.waitForTimeout(1500); // "Lumi moved in!" gives way to her lines
  await shot(page, info, "hut-lumi");
  await go(page);
  expect(await pool(page)).toContain("icicle");
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.offer.push("icicle"); // a level-up offering her card: the scene opens the cards for any open offer
  });
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(400); // the cards fade in
  await shot(page, info, "card-icicle");
});

test("winning the factory frees Elf Tähti: she joins the other four in the hut, and her wind-up toy joins the pool", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":"factory","met":4}');
  await go(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).played)).toBe(
    nth("factory"),
  );
  expect(await pool(page)).not.toContain("toy");
  await win(page);
  await page.reload(); // a won night is saved
  await hut(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).elves)).toEqual([
    "Aino",
    "Eetu",
    "Lumi",
    "Pipari",
    "Tähti",
  ]);
  await page.waitForTimeout(1500); // "Tähti moved in!" gives way to her lines
  await shot(page, info, "hut-tahti");
  await go(page);
  expect(await pool(page)).toContain("toy");
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.offer.push("toy"); // a level-up offering her card: the scene opens the cards for any open offer
  });
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(400); // the cards fade in
  await shot(page, info, "card-toy");
  await page.keyboard.press("Enter"); // her card, the only one
  await page.waitForFunction(() => !window.game.scene.isActive("cards"));
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.cookies.wait = 1e9; // the toy alone goes for the grump
    night.horde.spawnAt(night.wichtel.x + 90, night.wichtel.y);
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.toy.out[0] >= 0);
  await page.waitForTimeout(200); // on its way
  await shot(page, info, "toy");
});
