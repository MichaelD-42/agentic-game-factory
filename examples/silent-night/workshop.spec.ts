import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, shot } from "./steps";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";
import { PERKS, WORKSHOP } from "./home/perks";

const KEYS = Object.keys(PERKS); // the shop's cards, in order
import type { Upgrade } from "./night/gifts";

const home = (page: Page) =>
  page.evaluate(() => {
    const { stash, shop } = window.game.scene.getScene("home") as HomeScene;
    return { crumbs: stash.crumbs, perks: { ...stash.perks }, shelf: shop.shelf };
  });

/** From the hut's door, Down to the Workshop shelf, right to its k-th card, Enter, and left back round to the door. */
async function buyInWorkshop(page: Page, k: number) {
  await page.keyboard.press("ArrowDown");
  for (let i = 0; i <= k; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  for (let i = 0; i <= k; i++) await page.keyboard.press("ArrowLeft");
}

/** Fills the joy bar until a level-up offers `u`, taking the first card of every other offer, then takes `u` with the arrows. */
async function takeWhenOffered(page: Page, u: Upgrade) {
  for (let level = 0; level < 12; level++) {
    await page.evaluate(() => {
      (window.game.scene.getScene("night") as NightScene).night.joy = 1e9; // a full bar, again after each pick
    });
    await page.waitForFunction(() => window.game.scene.isActive("cards"));
    const offer = await page.evaluate(() => [
      ...(window.game.scene.getScene("night") as NightScene).night.offer,
    ]);
    await page.waitForTimeout(400); // the cards ignore input for a moment
    if (offer.includes(u))
      await page.evaluate(() => {
        (window.game.scene.getScene("night") as NightScene).night.joy = -Infinity; // no more cards once it is taken
      });
    const k = Math.max(0, offer.indexOf(u));
    for (let i = 0; i < k; i++) await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => !window.game.scene.isActive("cards"));
    if (offer.includes(u)) return offer;
  }
  throw new Error(`${u} was never offered`);
}

/** Clears the night of grumps, bumps and level-ups, so a rule shows alone. */
const quiet = (page: Page) =>
  page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.spawnIn = 1e9;
    night.horde.alive.fill(0);
  });

test("Baubles bought in the Workshop come up as a card, and a taken bauble pops on a grump and calms it", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":500}');
  await buyInWorkshop(page, WORKSHOP.indexOf("baubles"));
  await shot(page, info, "workshop-bought");
  const bought = await home(page);
  expect(bought.shelf).toBe(1);
  expect(bought.perks.baubles).toBe(1);
  expect(bought.crumbs).toBe(500 - PERKS.baubles[0]);
  await go(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).owned.perks)).toEqual(
    [],
  ); // an unlock is no perk over his head: it works only once its card is taken
  await quiet(page);
  const offer = await takeWhenOffered(page, "baubles");
  expect(offer).toContain("baubles");
  await page.waitForFunction(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return night.tiers.baubles === 1 && night.baubles.alive.includes(1);
  });
  await shot(page, info, "bauble-lying");
  const i = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.joy = -Infinity;
    const b = night.baubles.alive.indexOf(1);
    const i = night.horde.spawnAt(night.baubles.x[b] + 3, night.baubles.y[b]);
    night.horde.grump[i] = 50; // past one pop: it stays to be read
    return i;
  });
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.baubles.popped > 0,
  );
  await shot(page, info, "bauble-pop");
  expect(
    await page.evaluate((i) => (window.game.scene.getScene("night") as NightScene).night.horde.grump[i], i),
  ).toBeLessThan(50);
});

/** px a game second he walks right, measured over 0.6 s of held keys. */
async function pace(page: Page) {
  const read = () =>
    page.evaluate(() => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      return [night.wichtel.x, night.clock];
    });
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(150);
  const [x0, t0] = await read();
  await page.waitForTimeout(600);
  const [x1, t1] = await read();
  await page.keyboard.up("ArrowRight");
  return (x1 - x0) / (t1 - t0);
}

test("Warm scarf bought in the Workshop, then taken, walks him 8 % faster", async ({ page }) => {
  await hutWith(page, '{"crumbs":500}');
  await buyInWorkshop(page, WORKSHOP.indexOf("scarf"));
  expect((await home(page)).perks.scarf).toBe(1);
  await go(page);
  await quiet(page);
  const before = await pace(page);
  await takeWhenOffered(page, "scarf");
  await quiet(page);
  const after = await pace(page);
  expect(after / before).toBeCloseTo(1.08, 1);
  expect(after).toBeGreaterThan(before * 1.04);
});

/** A lone grump (dx, dy) px from him, placed before the card: the night waits while the cards are open. */
const place = (page: Page, dx: number, dy: number) =>
  page.evaluate(
    ([dx, dy]) => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      night.horde.grump[night.horde.spawnAt(night.wichtel.x + dx, night.wichtel.y + dy)] = 1; // one hit calms it
    },
    [dx, dy],
  );

/** The night once `seconds` more of it have passed. */
async function after(page: Page, seconds: number) {
  const read = () =>
    page.evaluate(() => {
      const { clock, pacified, reindeer, wichtel, dropped } = (
        window.game.scene.getScene("night") as NightScene
      ).night;
      return { clock, pacified, runs: reindeer.runs, far: wichtel.far, luck: dropped.luck };
    });
  const { clock } = await read();
  await page.waitForFunction(
    (until) => (window.game.scene.getScene("night") as NightScene).night.clock > until,
    clock + seconds,
  );
  return read();
}

test("the Christmas star and a Reindeer each calm a grump, the Lantern reaches 10 % farther, the Lucky sock brings 10 % luck", async ({
  page,
}) => {
  await hutWith(page, '{"perks":{"star":1,"reindeer":1,"lantern":1,"sock":1}}');
  await go(page);
  await quiet(page);
  const pool = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.cookies.wait = 1e9; // only the skill under test calms
    return [...night.pool];
  });
  /** Takes `u`, the pool narrowed to it: cards taken on the way could fill the gift slots or calm the grump themselves. */
  const take = async (u: Upgrade) => {
    await page.evaluate(
      (only) => {
        (window.game.scene.getScene("night") as NightScene).night.pool = only;
      },
      pool.filter((v) => v === u),
    );
    await takeWhenOffered(page, u);
  };

  await place(page, 0, 90);
  await take("star");
  const starred = await after(page, 2); // the beam points down after 1 s
  expect(starred.pacified, "grumps the star calmed").toBe(1);

  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.tiers.star = 0; // or its beam calms the Reindeer's grump
  });
  await place(page, 80, 0);
  await take("reindeer");
  const galloped = await after(page, 2); // the first gallop starts 0.5 s after the pick and takes about 1 s
  expect(galloped.runs, "gallops").toBeGreaterThan(0);
  expect(galloped.pacified - starred.pacified, "grumps the Reindeer calmed").toBe(1);

  await take("lantern");
  await take("sock");
  const { far, luck } = await after(page, 0);
  expect(far, "the Lantern's reach").toBeCloseTo(1.1, 5);
  expect(luck, "the Lucky sock's luck").toBeCloseTo(0.1, 5);
});

// Upright, the narrowest view the hut supports: 390 art px across.
test.describe("on a 390x844 phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the hut's Perks and Workshop shelves switch with Down, Up or a tap on a name, and every card shows whole", async ({
    page,
  }, info) => {
    await hutWith(page, '{"crumbs":100,"perks":{"lantern":1}}');
    const cards = () =>
      page.evaluate((keys) => {
        const { shop } = window.game.scene.getScene("home") as HomeScene;
        const { width, height } = window.game.scale;
        return keys
          .map((k, i) => ({ k, card: shop.cards[i] }))
          .filter(({ card }) => card.visible)
          .map(({ k, card }) => {
            const b = card.getBounds();
            return {
              k,
              whole: b.left >= 0 && b.top >= 0 && b.right <= width && b.bottom <= height,
              box: [b.left, b.top, b.right, b.bottom],
              lines: card.list
                .filter((o) => o.type === "Text")
                .map((o) => (o as Phaser.GameObjects.Text).text),
            };
          });
      }, KEYS);
    const perks = await cards();
    await shot(page, info, "perks-shelf-390");
    expect(perks.map(({ k }) => k)).toEqual(["cocoa", "magnet", "boots", "cards", "banish"]);
    await page.keyboard.press("ArrowDown");
    await shot(page, info, "workshop-shelf-390");
    const workshop = await cards();
    expect(workshop.map(({ k }) => k)).toEqual([...WORKSHOP]);
    for (const { k, whole } of [...perks, ...workshop]) expect(whole, k).toBe(true);
    for (const a of workshop)
      for (const b of workshop)
        if (a !== b)
          expect(
            a.box[2] <= b.box[0] || b.box[2] <= a.box[0] || a.box[3] <= b.box[1] || b.box[3] <= a.box[1],
          ).toBe(true);
    expect(new Set(workshop.map(({ box }) => box[1])).size).toBe(2); // six cards on 390 px: two rows
    const baubles = workshop.find(({ k }) => k === "baubles")?.lines ?? [];
    expect(baubles).toEqual(expect.arrayContaining(["Baubles", "New gift", String(PERKS.baubles[0])]));
    const lantern = workshop.find(({ k }) => k === "lantern")?.lines.join(" ") ?? "";
    expect(lantern).toContain("Passive");
    expect(lantern).toContain("In the pool");
    await page.keyboard.press("ArrowUp");
    expect((await home(page)).shelf).toBe(0);
    const [x, y] = await page.evaluate(() => {
      const { shop } = window.game.scene.getScene("home") as HomeScene;
      const { left, top } = window.game.scale.canvas.getBoundingClientRect();
      const { zoom } = window.game.scale;
      const b = shop.tabs[1].getBounds();
      return [left + b.centerX * zoom, top + b.centerY * zoom];
    });
    await page.mouse.click(x, y);
    expect((await home(page)).shelf).toBe(1);
  });
});
