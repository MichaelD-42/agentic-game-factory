import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, shot, wake } from "./steps";
import type { HomeScene } from "./home/scene";
import type { MenuScene } from "./home/menu";
import type { NightScene } from "./night/scene";
import type { IntroScene } from "./night/intro";
import { UPGRADES } from "./night/gifts";

const menu = (page: Page) => page.evaluate(() => (window.game.scene.getScene("menu") as MenuScene).labels);
const opened = async (page: Page) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  await page.waitForTimeout(600); // the menu ignores input for a moment
};

test.describe("in a German browser", () => {
  test.use({ locale: "de-DE" });

  test("the game starts in German, a tap on the switch turns it English, and a reload keeps the choice", async ({
    page,
  }, info) => {
    await opened(page);
    expect(await menu(page)).toEqual(["Neues Spiel"]);
    expect(await page.title()).toBe("Stille Nacht");
    await shot(page, info, "menu-de");
    const [x, y] = await page.evaluate(() => {
      const b = (window.game.scene.getScene("menu") as MenuScene).language.getBounds();
      const { left, top } = window.game.canvas.getBoundingClientRect();
      const { zoom } = window.game.scale;
      return [left + b.centerX * zoom, top + b.centerY * zoom];
    });
    await page.mouse.click(x, y);
    expect(await menu(page)).toEqual(["New game"]);
    await opened(page);
    expect(await menu(page)).toEqual(["New game"]);
    expect(await page.getAttribute("html", "lang")).toBe("en");
  });

  test("the story's captions fit an upright phone", async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await opened(page);
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter"); // Merry
    await page.waitForFunction(() => window.game.scene.isActive("intro"));
    const seen = new Set<string>();
    while (seen.size < 5) {
      await page.waitForTimeout(400);
      const { text, left, right, width } = await page.evaluate(() => {
        const { caption, scale } = window.game.scene.getScene("intro") as IntroScene;
        const b = caption.getBounds();
        return { text: caption.text, left: b.left, right: b.right, width: scale.width };
      });
      if (seen.size === 0) await shot(page, info, "intro-de");
      seen.add(text);
      expect(left, text).toBeGreaterThanOrEqual(0);
      expect(right, text).toBeLessThanOrEqual(width);
      if (seen.size < 5) await page.keyboard.press("Space");
    }
    expect([...seen][4]).toContain("Besänftige");
  });
});

test("L in the menu over the hut says the hut's own texts again in German, and back", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":250,"nights":1,"met":1}');
  const texts = () =>
    page.evaluate(() => {
      const home = window.game.scene.getScene("home") as HomeScene;
      return [home.count.text, home.start.text.text, home.shop.tabs[1].text, home.says!.text.split("\n")[1]];
    });
  const english = await texts();
  const flip = async () => {
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => window.game.scene.isActive("menu"));
    await page.waitForTimeout(600);
    await page.keyboard.press("l");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !window.game.scene.isActive("menu"));
  };
  await flip();
  await shot(page, info, "hut-de");
  expect(await texts()).toEqual([
    "250 Krümel da",
    "In die Nacht",
    "Werkstatt",
    "Der König hat Eetu ins Dorf gebracht.",
  ]);
  await flip();
  expect(await texts()).toEqual(english);
});

for (const locale of ["en-US", "de-DE"])
  test.describe(`in ${locale}`, () => {
    test.use({ locale });

    test("every level-up card's texts lie inside it, none over another", async ({ page }, info) => {
      test.setTimeout(60_000);
      await hutWith(page, '{"crumbs":0,"nights":"castle","met":5}');
      await go(page);
      for (let k = 0; k < UPGRADES.length; k += 3) {
        await page.evaluate(
          (offer) => {
            const { night: n } = window.game.scene.getScene("night") as NightScene;
            n.safe = 1e9;
            n.joy = -Infinity;
            n.pool = offer.concat(n.pool);
            n.tiers.star = n.tiers.reindeer = n.tiers.baubles = 1;
            n.offer.push(...offer);
          },
          UPGRADES.slice(k, k + 3),
        );
        await page.waitForFunction(() => window.game.scene.isActive("cards"));
        await page.waitForTimeout(350);
        await shot(page, info, `cards-${locale}-${k / 3}`);
        const wrong = await page.evaluate(() =>
          window.game.scene.getScene("cards").children.list.flatMap((card) => {
            if (card.type !== "Container") return [];
            const { list } = card as Phaser.GameObjects.Container;
            const frame = (list[2] as Phaser.GameObjects.Rectangle).getBounds(); // past its rays and its paper
            const texts = list.filter((o) => o.type === "Text").map((o) => o as Phaser.GameObjects.Text);
            const boxes = texts.filter((o) => o.text).map((o) => ({ text: o.text, b: o.getBounds() }));
            return boxes
              .filter(
                ({ b }, i) =>
                  b.left < frame.left ||
                  b.right > frame.right ||
                  b.top < frame.top ||
                  b.bottom > frame.bottom ||
                  boxes.some((o, j) => j > i && o.b.top < b.bottom && b.top < o.b.bottom),
              )
              .map(({ text }) => text);
          }),
        );
        expect(wrong).toEqual([]);
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => !window.game.scene.isActive("cards"));
      }
    });
  });

test("a German hut fits the smallest view, its start button and prices included", async ({ page }, info) => {
  await page.addInitScript(() => localStorage.setItem("silent-night-lang", "de"));
  await page.setViewportSize({ width: 1920, height: 1080 });
  await hutWith(page, '{"crumbs":500,"nights":"all","met":5}');
  for (const key of ["ArrowRight", "ArrowDown", ...Array<string>(5).fill("ArrowRight")]) {
    await page.keyboard.press(key);
    const ok = await page.evaluate(() => {
      const { tell, start, scale, shop } = window.game.scene.getScene("home") as HomeScene;
      const [text, go, label] = [tell.line.getBounds(), start.plate.getBounds(), start.text.getBounds()];
      const price = tell.buy.text.getBounds();
      const plate = tell.buy.plate.getBounds();
      const cards = shop.cards.every((card) => {
        const frame = (card.list[1] as Phaser.GameObjects.Rectangle).getBounds(); // over its paper
        return card.list.every((o) => {
          if (o.type !== "Text") return true;
          const b = (o as Phaser.GameObjects.Text).getBounds();
          return b.left >= frame.left && b.right <= frame.right && b.bottom <= frame.bottom + 1;
        });
      });
      return (
        text.bottom <= scale.height &&
        label.left > go.left &&
        label.right < go.right &&
        (!tell.buy.box.visible ||
          (text.right <= plate.left && price.left > plate.left && price.right < plate.right)) &&
        cards
      );
    });
    expect(ok, key).toBe(true);
  }
  await shot(page, info, "hut-de-1920");
});

test("a German boss's name shows its umlaut as a proper letter, not a small one among capitals", async ({
  page,
}, info) => {
  await page.addInitScript(() => localStorage.setItem("silent-night-lang", "de"));
  await hutWith(page, '{"crumbs":5,"nights":"castle","met":5}');
  await go(page);
  await wake(page);
  await page.waitForTimeout(900);
  await shot(page, info, "king-de");
  const names = await page.evaluate(() => {
    const { children } = window.game.scene.getScene("night");
    const texts = (list: Phaser.GameObjects.GameObject[]): string[] =>
      list.flatMap((o) =>
        o.type === "Container"
          ? texts((o as Phaser.GameObjects.Container).list)
          : o.type === "Text"
            ? [(o as Phaser.GameObjects.Text).text]
            : [],
      );
    return texts(children.list).filter((text) => /humbugk/i.test(text));
  });
  expect(names).toEqual(["Humbugkönig", "Humbugkönig"]); // on the band and over his bar
});
