import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { open, shot } from "./steps";
import type { CardsScene } from "./night/cards";
import type { NightScene } from "./night/scene";
import { joyFor, type Upgrade } from "./night/gifts";

test("a full joy bar shows three cards; Enter takes the chosen one and the night goes on", async ({
  page,
}) => {
  await open(page);
  const first = await page.evaluate((need) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 999; // bumps stay out of this rule
    night.joy = need; // exactly one full bar: the next step opens the cards
    return night.level;
  }, joyFor(1));
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  const { offer, tiers, clock } = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return { offer: [...night.offer], tiers: { ...night.tiers }, clock: night.clock };
  });
  expect(offer).toHaveLength(3);
  await page.waitForTimeout(400); // the cards ignore input for a moment, so a key meant for the night can't pick
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.clock)).toBe(
    clock,
  );
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.waitForFunction(
    () => window.game.scene.isActive("night") && !window.game.scene.isActive("cards"),
  );
  const after = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return { level: night.level, tiers: { ...night.tiers }, open: night.offer.length };
  });
  expect(after.level).toBe(first + 1);
  expect(after.open).toBe(0);
  const taken = offer[1] as keyof typeof tiers;
  expect(after.tiers[taken]).toBe(tiers[taken] + 1);
});

test("B banishes the chosen card: a fresh card takes its place, its upgrade never comes back that night, and the count falls from 2 to 1", async ({
  page,
}, info) => {
  await cardsOpen(page);
  const shown = () =>
    page.evaluate(() => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      const cards = window.game.scene.getScene("cards") as CardsScene;
      return {
        offer: [...night.offer],
        banishes: night.banishes,
        count: cards.count.text,
        names: cards.names.map((name) => name.text),
      };
    });
  const before = await shown();
  expect(before.banishes).toBe(2);
  expect(before.count).toBe("2");
  await shot(page, info, "banish-before");
  await page.keyboard.press("KeyB");
  await expect.poll(async () => (await shown()).banishes).toBe(1);
  const after = await shown();
  const gone = before.offer[0];
  expect(after.count).toBe("1");
  expect(after.offer).toHaveLength(before.offer.length);
  expect(after.offer[0]).not.toBe(gone);
  expect(after.offer.slice(1)).toEqual(before.offer.slice(1));
  expect(after.names[0]).not.toBe(before.names[0]);
  expect(after.names.slice(1)).toEqual(before.names.slice(1));
  await shot(page, info, "banish-after");
  for (let level = 0; level < 6; level++) {
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => !window.game.scene.isActive("cards"));
    await page.evaluate(() => {
      (window.game.scene.getScene("night") as NightScene).night.joy = 1e9; // a full bar again
    });
    await page.waitForFunction(() => window.game.scene.isActive("cards"));
    const { offer, count } = await shown();
    expect(offer).not.toContain(gone);
    expect(count).toBe("1");
    await page.waitForTimeout(400);
  }
});

/** Opens the first night's cards with bumps and spawns out of the way, from `pool` where one is given, past their deaf moment. */
async function cardsOpen(page: Page, pool?: Upgrade[]) {
  await open(page);
  await page.evaluate(
    ([need, pool]) => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      night.safe = 1e9;
      night.spawnIn = 1e9;
      if (pool) night.pool = pool;
      night.joy = need;
    },
    [joyFor(1), pool] as const,
  );
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(400); // the cards ignore input for a moment
}

/** The night's offer, Banishes left and whether the cards are open. */
const state = (page: Page) =>
  page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return { offer: [...night.offer], banishes: night.banishes, cards: window.game.scene.isActive("cards") };
  });

/** Taps the middle of a cards-scene object: the Banish button (k -1), or card k's name. */
const tap = async (page: Page, k: number) => {
  const [x, y] = await page.evaluate((k) => {
    const cards = window.game.scene.getScene("cards") as CardsScene;
    const { left, top } = window.game.scale.canvas.getBoundingClientRect();
    const { zoom } = window.game.scale;
    const b = (k < 0 ? cards.button : cards.names[k]).getBounds();
    return [left + b.centerX * zoom, top + b.centerY * zoom];
  }, k);
  await page.touchscreen.tap(x, y);
};

/** The view's width, and each card's middle and opacity. */
const laid = (page: Page) =>
  page.evaluate(() => {
    const { names, scale } = window.game.scene.getScene("cards") as CardsScene;
    return {
      width: scale.width,
      x: names.map((name) => Math.round(name.getBounds().centerX)),
      alpha: names.map((name) => name.parentContainer.alpha),
    };
  });

test("a resize while the cards fade in leaves them fully opaque", async ({ page }) => {
  await open(page);
  await page.evaluate((need) => {
    const cards = window.game.scene.getScene("cards");
    cards.events.once("create", () => (cards.tweens.timeScale = 0.1)); // the 150 ms fade lasts long enough to resize in
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = need;
  }, joyFor(1));
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  const { width } = await laid(page);
  await page.setViewportSize({ width: 1000, height: 720 });
  await page.waitForFunction((width) => window.game.scale.width !== width, width);
  expect(Math.max(...(await laid(page)).alpha)).toBeLessThan(1); // still fading
  await expect.poll(async () => (await laid(page)).alpha).toEqual([1, 1, 1]);
});

test.describe("on a 390x844 phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("a tap on the Banish button, then on card 2, banishes that card and keeps the cards open", async ({
    page,
  }, info) => {
    await cardsOpen(page);
    const before = await state(page);
    await tap(page, -1);
    await shot(page, info, "banish-armed-390");
    await tap(page, 2);
    await expect.poll(async () => (await state(page)).banishes).toBe(1);
    const after = await state(page);
    expect(after.offer[2]).not.toBe(before.offer[2]);
    expect(after.offer.slice(0, 2)).toEqual(before.offer.slice(0, 2));
    expect(after.cards).toBe(true);
    await shot(page, info, "banish-tapped-390");
  });

  test("an armed Banish tapped on cocoa is refused and stays armed, so a second tap never takes the card", async ({
    page,
  }) => {
    await cardsOpen(page, ["count", "power", "cocoa"]); // two legal upgrades: the third card is cocoa
    const before = await state(page);
    expect(before.offer[2]).toBe("cocoa");
    await tap(page, -1);
    await tap(page, 2);
    await page.waitForTimeout(200);
    await tap(page, 2);
    await page.waitForTimeout(200);
    expect(await state(page)).toEqual(before);
  });

  test("turning the phone while a refused card shakes leaves every card in its new place, fully opaque", async ({
    page,
  }) => {
    await cardsOpen(page, ["count", "power", "cocoa"]); // the third card is cocoa, which no Banish takes
    const upright = await laid(page);
    await page.evaluate(() => {
      window.game.scene.getScene("cards").tweens.timeScale = 0.1; // the 240 ms shake lasts long enough to turn the phone in
    });
    await tap(page, -1);
    await tap(page, 2);
    await expect.poll(async () => (await laid(page)).x[2]).not.toBe(upright.x[2]); // it shakes
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForFunction((width) => window.game.scale.width !== width, upright.width);
    await page.evaluate(() => {
      window.game.scene.getScene("cards").tweens.timeScale = 1;
    });
    await page.waitForTimeout(400); // past what was left of the shake
    const { width, x, alpha } = await laid(page);
    const apart = upright.x[1] - upright.x[0];
    const middle = Math.round(width / 2);
    expect(x).toEqual([middle - apart, middle, middle + apart]);
    expect(alpha).toEqual([1, 1, 1]);
  });
});
