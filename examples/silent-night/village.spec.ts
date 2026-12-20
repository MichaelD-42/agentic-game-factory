import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { door, go, hutWith, near, shot, wake, win } from "./steps";
import type { NightScene } from "./night/scene";
import { CAROLER, STOP } from "./night/horde";

/** Night 2, the village, from a save with night 1 won: the map chooses it first. */
async function village(page: Page) {
  await hutWith(page, '{"crumbs":5,"nights":1,"met":1}');
  await go(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).played)).toBe(1);
}

test("inside a singing caroler's song ring the Wichtel walks slower, outside at full speed", async ({
  page,
}, info) => {
  await village(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9; // bumps stay out of this rule
    night.joy = -Infinity; // so do level-ups
  });
  await page.keyboard.down("ArrowRight");
  /** His share of full speed over half a second of frames, a singing caroler kept `beside` px above him. */
  const pace = (beside: number) =>
    page.evaluate(
      async ([beside, caroler]) => {
        const { night } = window.game.scene.getScene("night") as NightScene;
        const { horde, wichtel: w } = night;
        const singer = horde.spawnAt(w.x, w.y - beside, caroler);
        const frame = () => {
          horde.x[singer] = w.x;
          horde.y[singer] = w.y - beside;
          horde.grump[singer] = 200;
        };
        const tick = () => new Promise((done) => requestAnimationFrame(done));
        frame();
        await tick();
        const [x, clock] = [w.x, night.clock];
        for (let k = 0; k < 30; k++) {
          frame();
          await tick();
        }
        const speed = (w.x - x) / (night.clock - clock);
        horde.hit(singer, 255);
        return speed / night.speed;
      },
      [beside, CAROLER] as const,
    );
  expect(await pace(34)).toBeCloseTo(0.6, 1); // inside the 40 px ring
  await shot(page, info, "village-song");
  expect(await pace(46)).toBeCloseTo(1, 1); // just outside it
  await page.keyboard.up("ArrowRight");
});

test("a won replay of the village frees no elf and says the Choirmaster smiles", async ({ page }) => {
  await hutWith(page, '{"crumbs":5,"nights":2,"met":2}');
  await door(page);
  await page.waitForTimeout(400); // the map fades in
  await page.keyboard.press("ArrowLeft"); // back from the lake, chosen first, to the village
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.game.scene.isActive("night") && !window.game.scene.isActive("map"));
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).played)).toBe(1);
  await win(page);
  const said = await page.evaluate(() =>
    window.game.scene
      .getScene("won")
      .children.list.flatMap((o) => ("list" in o ? (o.list as unknown[]) : [o]))
      .map((o) => (o as { text?: string }).text ?? "")
      .join(" "),
  );
  expect(said).toContain("the Choirmaster smiles");
});

test("a group of carolers walks in, stops short of him and sings", async ({ page }, info) => {
  await village(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = -Infinity;
    night.cookies.wait = 1e9; // or they are calmed before they sing
    night.clock = 120; // the spawn table's third minute: groups come
    night.marchIn = 0;
  });
  await page.waitForFunction(
    ([caroler, stop]) => {
      const { horde, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
      let singing = 0;
      for (let i = 0; i < horde.x.length; i++)
        if (
          horde.kind[i] === caroler &&
          horde.grumpy(i) &&
          Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) <= stop + 2
        )
          singing++;
      return singing >= 3;
    },
    [CAROLER, STOP] as const,
    { timeout: 20_000 },
  );
  await shot(page, info, "village-carolers");
});

test("after the 4th delivery the Choirmaster wakes and passes through telegraph, attack and open", async ({
  page,
}, info) => {
  await village(page);
  await shot(page, info, "village");
  await wake(page);
  await near(page);
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.general.name),
  ).toBe("Choirmaster");
  const seen: string[] = [];
  let shotAttack = false;
  await expect
    .poll(
      async () => {
        const state = await page.evaluate(
          () => (window.game.scene.getScene("night") as NightScene).night.general.state,
        );
        if (seen.at(-1) !== state) seen.push(state);
        if (state === "charge" && !shotAttack) {
          shotAttack = true;
          await page.waitForTimeout(250); // his notes fly clear of him
          await shot(page, info, "village-choirmaster");
        }
        return seen.join(" ");
      },
      { timeout: 30_000, intervals: [50] },
    )
    .toContain("telegraph charge open");
});
