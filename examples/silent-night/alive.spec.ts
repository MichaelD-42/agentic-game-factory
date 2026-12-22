import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, shot } from "./steps";
import type { NightScene } from "./night/scene";

/** Stands the Wichtel `px` right of the first visible prop whose key starts with `key`, in a night without grumps, for `ms`;
 * the prop's textures meanwhile, and how far it ended from where it was. */
const beside = async ([key, px, ms]: [string, number, number]) => {
  const scene = window.game.scene.getScene("night") as NightScene;
  const { night: n } = scene;
  n.safe = 1e9;
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.spawnIn = n.marchIn = Infinity;
  type Planted = { trees: Phaser.GameObjects.Image[]; baseX: number[]; baseY: number[] };
  const { trees: props, baseX, baseY } = scene.forest as unknown as Planted;
  const named = (image: Phaser.GameObjects.Image) => image.texture.key.startsWith(key);
  if (!props.some((image) => image.visible && named(image))) {
    const i = props.findIndex(named); // none in view: he goes to one, 200 px off so it does not shy yet
    [n.wichtel.x, n.wichtel.y] = [n.wichtel.prevX, n.wichtel.prevY] = [baseX[i] + 200, baseY[i]];
    while (!props[i].visible) await new Promise((done) => requestAnimationFrame(done));
  }
  const prop = props.find((image) => image.visible && named(image))!;
  const [x, y] = [prop.x, prop.y];
  n.wichtel.x = n.wichtel.prevX = x + px;
  n.wichtel.y = n.wichtel.prevY = y;
  const seen = new Set<string>();
  for (const end = performance.now() + ms; performance.now() < end;) {
    await new Promise((done) => requestAnimationFrame(done));
    seen.add(prop.texture.key);
  }
  return { seen: [...seen], moved: Math.hypot(prop.x - x, prop.y - y) };
};

const stand = (page: Page, key: string, px: number, ms: number) =>
  page.evaluate(beside, [key, px, ms] as [string, number, number]);

test("a fir he brushes past shakes, a hare hops off from him, and a campfire flickers", async ({
  page,
}, info) => {
  await open(page);
  const far = await stand(page, "hare", 200, 600);
  expect(far).toMatchObject({ moved: 0 });
  const near = await stand(page, "hare", 20, 900);
  expect(near.moved).toBeGreaterThan(20);
  await shot(page, info, "hare");
  const fir = await stand(page, "fir-snowy", 3, 400);
  expect(fir.seen).toEqual(expect.arrayContaining(["fir-snowy~1", "fir-snowy~2"]));
  await shot(page, info, "fir");
  const fire = await stand(page, "campfire", 30, 600);
  expect(fire.seen).toHaveLength(3);
  await shot(page, info, "campfire");
});

test("a seal dives into its hole as he comes close, and comes up once he is gone", async ({ page }, info) => {
  await hutWith(page, `{"crumbs":5,"nights":"lake","met":2}`);
  await go(page);
  const near = await stand(page, "seal", 30, 900);
  expect(near.seen.at(-1)).toMatch(/~3$/);
  await shot(page, info, "seal-under");
  const far = await stand(page, "seal", 120, 900);
  expect(far.seen.at(-1)).not.toContain("~");
  await shot(page, info, "seal-up");
});

test("smoke rises from night 2's cottages", async ({ page }, info) => {
  await hutWith(page, `{"crumbs":5,"nights":1,"met":1}`);
  await go(page);
  await stand(page, "cottage", 40, 500);
  const smoking = await page.evaluate(() => {
    const { children } = window.game.scene.getScene("night") as NightScene;
    return children.list.filter((o) => {
      const image = o as Phaser.GameObjects.Image;
      return image.visible && image.texture?.key === "smoke";
    }).length;
  });
  expect(smoking).toBeGreaterThan(1);
  await shot(page, info, "village");
});
