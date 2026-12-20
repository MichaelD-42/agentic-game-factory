import { expect, test } from "@playwright/test";
import "../../tests/game";
import { hutWith } from "./steps";
import type { HomeScene } from "./home/scene";

for (const [width, height, rows] of [
  [960, 540, 1],
  [390, 844, 2],
])
  test(`the arrows move as the hut is drawn on ${width}x${height}: up to the door, down to the cards, past a shelf's end to the other`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await hutWith(page, '{"crumbs":0,"nights":1,"met":1}');
    const at = async (...keys: string[]) => {
      for (const key of keys) await page.keyboard.press(`Arrow${key}`);
      return page.evaluate(() => {
        const home = window.game.scene.getScene("home") as HomeScene;
        const { chosen } = home as unknown as { chosen: number };
        return home.shop.keys[chosen] ?? `door, shelf ${home.shop.shelf}`;
      });
    };
    expect(await at("Up")).toBe("door, shelf 0");
    expect(await at("Down")).toBe("cocoa");
    expect(await at("Right")).toBe("magnet");
    expect(await at("Down")).toBe(rows === 2 ? "banish" : "magnet"); // two rows: three cards, then two
    for (let row = 0; row < rows; row++) await at("Up");
    expect(await at()).toBe("door, shelf 0");
    expect(await at("Right")).toBe("door, shelf 1");
    expect(await at("Left", "Down", "Right", "Right", "Right", "Right")).toBe("banish");
    expect(await at("Right")).toBe("baubles");
    expect(await at("Left")).toBe("banish");
  });
