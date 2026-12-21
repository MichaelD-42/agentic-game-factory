import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { open, shot, wake } from "./steps";
import type { NightScene } from "./night/scene";
import { DELIVERIES } from "./night/chimneys";

/** Bumps the Wichtel, and reads whether the camera shook on the frames after it. */
const bump = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const scene = window.game.scene.getScene("night") as NightScene;
        const { night: n } = scene;
        const { cocoa } = n;
        let frames = 0;
        let moved = false;
        n.safe = 0;
        n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
        const look = () => {
          if (n.cocoa === cocoa) return;
          moved ||= scene.juice.shakeX !== 0 || scene.juice.shakeY !== 0;
          if (++frames < 8) return;
          window.game.events.off("postrender", look);
          resolve(moved);
        };
        window.game.events.on("postrender", look);
      }),
  );

test("V switches the camera shake off, and the choice survives a reload", async ({ page }) => {
  await open(page);
  expect(await bump(page)).toBe(true);
  await page.waitForTimeout(400); // the shake ends
  await page.keyboard.press("v");
  expect(await bump(page)).toBe(false);
  await page.reload();
  await open(page);
  expect(await bump(page)).toBe(false);
});

test("a dizzy General's first hit stops the night for a moment, later ones do not", async ({ page }) => {
  await open(page);
  await page.evaluate((delivered) => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.safe = 1e9;
    n.joy = -Infinity;
    n.chimney.delivered = delivered;
  }, DELIVERIES);
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.general.state !== "asleep",
  );
  const clock = () => page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.clock);
  const held = await clock();
  await expect.poll(clock).toBeGreaterThan(held); // his entrance holds the night first
  const stops = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const { night: n } = window.game.scene.getScene("night") as NightScene;
        const { horde, general: g } = n;
        n.cookies.wait = 1e9; // only the cookie below hits him
        horde.x[g.slot] = n.wichtel.x + 60;
        horde.y[g.slot] = n.wichtel.y;
        g.state = "open";
        g.time = 3;
        let [last, still, stops, frames, since] = [n.clock, 0, 0, 0, performance.now()];
        const hit = () => {
          // a cookie on him at frames 10 and 40
          if (frames === 10 || frames === 40) {
            n.cookies.x[0] = horde.x[g.slot];
            n.cookies.y[0] = horde.y[g.slot];
            n.cookies.vx[0] = n.cookies.vy[0] = 0;
            n.cookies.life[0] = 0.5;
          }
        };
        const look = () => {
          const now = performance.now();
          if (n.clock === last) still++;
          else {
            if (still > 0 && now - since > 50) stops++; // a hit-stop holds the clock 70 ms, a fast display's empty frame a few
            [still, since, last] = [0, now, n.clock];
          }
          if (++frames < 70) return;
          window.game.events.off("prestep", hit).off("postrender", look);
          resolve(stops);
        };
        window.game.events.on("prestep", hit).on("postrender", look);
      }),
  );
  expect(stops).toBe(1);
});

test("a calmed grump bursts into glitter, once", async ({ page }) => {
  await open(page);
  const alive = await page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const scene = window.game.scene.getScene("night") as NightScene;
        const { night: n } = scene;
        const glitter = scene.children.list.find(
          (o) =>
            o.type === "ParticleEmitter" &&
            (o as Phaser.GameObjects.Particles.ParticleEmitter).texture.key === "spark",
        ) as Phaser.GameObjects.Particles.ParticleEmitter;
        n.cookies.wait = 1e9;
        const i = n.horde.spawnAt(n.wichtel.x + 60, n.wichtel.y);
        const seen: number[] = [];
        n.horde.hit(i, n.horde.grump[i]);
        const look = () => {
          seen.push(glitter.getAliveParticleCount());
          if (seen.length < 20) return;
          window.game.events.off("postrender", look);
          resolve(seen);
        };
        window.game.events.on("postrender", look);
      }),
  );
  expect(Math.max(...alive)).toBe(10);
});

test("a hot cocoa card fills a mug in the HUD at once", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const { night: n, hud } = window.game.scene.getScene("night") as NightScene;
    hud.show(2);
    n.safe = 1e9;
    n.cocoa = 2;
    n.offer = ["cocoa"];
  });
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(500); // the cards ignore input for a moment
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !window.game.scene.isActive("cards"));
  const full = () =>
    page.evaluate(() => {
      const { mugs } = (window.game.scene.getScene("night") as NightScene).hud;
      return (mugs.row.list as Phaser.GameObjects.Image[]).filter((m) => m.texture.key === "mug-big").length;
    });
  await expect.poll(full, { timeout: 2000 }).toBe(3);
  await page.waitForTimeout(1000); // the won mug flickers for a moment
  expect(await full()).toBe(3);
});

test("25 grumps calmed in a row show under the HUD and burst once, their notes in the range a browser plays", async ({
  page,
}, info) => {
  const clamped: string[] = [];
  page.on("console", (msg) => msg.text().includes("nominal range") && clamped.push(msg.text()));
  await open(page);
  const run = await page.evaluate(
    () =>
      new Promise<{ text: string; played: number; crumbs: number }>((resolve) => {
        const scene = window.game.scene.getScene("night") as NightScene;
        const { night: n } = scene;
        n.safe = 1e9;
        n.joy = -Infinity;
        n.cookies.wait = 1e9;
        let k = 0;
        const calm = () => {
          if (++k <= 26) {
            const i = n.horde.spawnAt(n.wichtel.x + Math.cos(k) * 70, n.wichtel.y + Math.sin(k) * 50);
            n.horde.hit(i, n.horde.grump[i]);
            n.dropped.drop(n.wichtel.x + 30, n.wichtel.y);
            n.pacified++;
          }
          if (k < 30) return;
          window.game.events.off("poststep", calm);
          resolve({ text: scene.chain.text.text, played: window.sound.played.chain, crumbs: n.crumbs });
        };
        window.game.events.on("poststep", calm);
      }),
  );
  await shot(page, info, "chain");
  const gap = await page.evaluate(() => {
    const { chain, hud } = window.game.scene.getScene("night") as NightScene;
    return chain.text.getBounds().top - hud.strip.getBounds().bottom;
  });
  expect(gap).toBeGreaterThan(0);
  expect(run.text).toBe("26 smiles");
  expect(run.played).toBe(1);
  expect(clamped).toEqual([]);
});

test("the boss's last hit plays in slow motion, then the grumps smile from him outward", async ({
  page,
}, info) => {
  await open(page);
  await wake(page);
  await page.evaluate(async () => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    const { horde, general: g } = n;
    n.cookies.wait = 1e9;
    n.cookies.life.fill(0); // only the hit below calms anyone
    horde.x[g.slot] = n.wichtel.x + 40;
    horde.y[g.slot] = n.wichtel.y;
    for (let k = 0; k < 60; k++)
      horde.spawnAt(
        n.wichtel.x + 40 + Math.cos(k * 2.4) * (40 + k * 3),
        n.wichtel.y + Math.sin(k * 2.4) * (40 + k * 2),
      );
    for (let k = 0; k < 2; k++) await new Promise((done) => requestAnimationFrame(done)); // drawn, so all are watched below
  });
  const seen = await page.evaluate(
    () =>
      new Promise<{ grumps: number; first: number; last: number }>((resolve) => {
        const scene = window.game.scene.getScene("night") as NightScene;
        const { horde, general: g } = scene.night;
        const at: number[] = []; // ms after the hit each grump's smile showed
        const start = performance.now();
        const grumps = scene.children.list.filter((o) => {
          const { key } = (o as Phaser.GameObjects.Image).texture ?? {};
          return (
            key?.startsWith("humbug") && !key.endsWith("calm") && (o as Phaser.GameObjects.Image).visible
          );
        }) as Phaser.GameObjects.Image[];
        const smiles = new Set<Phaser.GameObjects.Image>();
        horde.least = 0; // past his shortest fight
        horde.hit(g.slot, horde.grump[g.slot]);
        const look = () => {
          for (const grump of grumps)
            if (!smiles.has(grump) && grump.texture.key.endsWith("calm")) {
              smiles.add(grump);
              at.push(performance.now() - start);
            }
          if (smiles.size < grumps.length) return;
          window.game.events.off("postrender", look);
          resolve({ grumps: grumps.length, first: at[0], last: at.at(-1)! });
        };
        window.game.events.on("postrender", look);
      }),
  );
  await shot(page, info, "finale");
  expect(seen.grumps).toBeGreaterThanOrEqual(60);
  expect(seen.first).toBeGreaterThan(700); // the slow motion first
  expect(seen.last - seen.first).toBeGreaterThan(200);
  await page.waitForFunction(() => window.game.scene.isActive("won"));
});
