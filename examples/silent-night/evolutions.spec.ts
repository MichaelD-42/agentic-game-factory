import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, shot } from "./steps";
import type { NightScene } from "./night/scene";
import { EVOLUTIONS, TOP, type Evolution, type Tiers, type Upgrade } from "./night/gifts";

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
  expect(texts).toEqual(
    expect.arrayContaining(["Blizzard", "Evolution", "3 icicles a throw", "Icicle 5 + Quick hands"]),
  );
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

test("a Snowball fight's three snowballs each burst into flakes", async ({ page }, info) => {
  await hutWith(page, '{"crumbs":0,"nights":1}'); // Aino freed
  await go(page);
  const most = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const scene = window.game.scene.getScene("night") as NightScene;
        const { night: n } = scene;
        n.safe = n.cookies.wait = n.spawnIn = n.marchIn = 1e9;
        n.joy = -Infinity;
        n.horde.alive.fill(0);
        for (const dy of [-60, 0, 60]) n.horde.spawnAt(n.wichtel.x + 80, n.wichtel.y + dy);
        n.horde.grump.fill(999);
        n.tiers.hug = 5;
        n.tiers.fight = 1;
        const flakes = scene.children.list.filter(
          (o) =>
            o.type === "ParticleEmitter" &&
            (o as Phaser.GameObjects.Particles.ParticleEmitter).texture.key === "flake" &&
            !(o as Phaser.GameObjects.Particles.ParticleEmitter).emitting, // not the falling snow
        ) as Phaser.GameObjects.Particles.ParticleEmitter[];
        let seen = 0;
        let after = 0; // frames since the burst
        const look = () => {
          for (const f of flakes) seen = Math.max(seen, f.getAliveParticleCount());
          if (seen === 0 || ++after < 10) return;
          window.game.events.off("postrender", look);
          resolve(seen);
        };
        window.game.events.on("postrender", look);
      }),
  );
  await shot(page, info, "snowball-fight");
  expect(most).toBe(3 * 24);
});

/** Offers one card, takes it with Enter, and reads what its first frames did. */
async function take(page: Page, card: Upgrade, own: Partial<Tiers>) {
  await page.evaluate(
    ([card, own]) => {
      const { night: n } = window.game.scene.getScene("night") as NightScene;
      n.safe = n.cookies.wait = n.spawnIn = n.marchIn = 1e9;
      n.horde.alive.fill(0);
      n.joy = -Infinity;
      Object.assign(n.tiers, own);
      n.offer = [card];
    },
    [card, own] as const,
  );
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(500); // the cards ignore input for a moment
  await page.evaluate(() => {
    const scene = window.game.scene.getScene("night") as NightScene;
    const glitter = scene.children.list.find(
      (o) =>
        o.type === "ParticleEmitter" &&
        (o as Phaser.GameObjects.Particles.ParticleEmitter).texture.key === "spark",
    ) as Phaser.GameObjects.Particles.ParticleEmitter;
    const { evolve, take } = window.sound.played; // the menu's keys sound too
    const seen = { sparks: 0, shook: false, frames: 0, evolve, take };
    Object.assign(window, { seen });
    window.game.events.on("postrender", () => {
      seen.sparks = Math.max(seen.sparks, glitter.getAliveParticleCount());
      seen.shook ||= scene.juice.shakeX !== 0 || scene.juice.shakeY !== 0;
      if (!window.game.scene.isActive("cards")) seen.frames++;
    });
  });
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => (window as unknown as { seen: { frames: number } }).seen.frames > 10);
  return page.evaluate(() => {
    const { seen } = window as unknown as {
      seen: { sparks: number; shook: boolean; evolve: number; take: number };
    };
    const { evolve, take } = window.sound.played;
    return { sparks: seen.sparks, shook: seen.shook, evolve: evolve - seen.evolve, take: take - seen.take };
  });
}

test("an evolution lands with its own sound, a bigger burst and a shake; a plain card with none of them", async ({
  page,
}, info) => {
  await open(page);
  expect(await take(page, "whirl", { cane: 5, quick: 1 })).toEqual({
    sparks: 90,
    shook: true,
    evolve: 1,
    take: 0,
  });
  await shot(page, info, "taken");
  await page.reload();
  await open(page);
  expect(await take(page, "power", {})).toEqual({ sparks: 30, shook: false, evolve: 0, take: 1 });
});

test("with the shake switched off an evolution shakes nothing", async ({ page }) => {
  await open(page);
  await page.keyboard.press("v");
  expect((await take(page, "whirl", { cane: 5, quick: 1 })).shook).toBe(false);
});

test("the longest cards and the hints stay inside their cards", async ({ page }, info) => {
  await open(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.safe = 1e9;
    Object.assign(n.tiers, { hug: 5, count: 1, star: 2, bells: 5, power: 1 });
    n.pool = [...n.pool, "hug", "star", "lantern"];
    n.offer = ["fight", "lantern", "sleigh", "star"];
  });
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(400); // faded in
  await shot(page, info, "cards-longest");
  const gaps = await page.evaluate(() =>
    window.game.scene
      .getScene("cards")
      .children.list.filter((o) => o.type === "Container")
      .map((o) => {
        const texts = (o as Phaser.GameObjects.Container).list.filter(
          (c) => c.type === "Text",
        ) as Phaser.GameObjects.Text[];
        const [, , effect, hint] = texts;
        return { text: hint.text, gap: hint.y - hint.height - (effect.y + effect.height) };
      }),
  );
  expect(gaps.map(({ text }) => text)).toEqual([
    "Snowball hug 5 + More cookies",
    "Evolves Christmas star",
    "Jingle bells 5 + Big cookies",
    "Evolves with Lantern",
  ]);
  for (const { text, gap } of gaps) expect(gap, text).toBeGreaterThanOrEqual(0);
});

/** Every gift whose evolution looks different, alone against a ring of grumps: its screenshot is the check. */
const LOOKS: [Evolution, number][] = [
  ["lights", 600],
  ["garland", 7000],
  ["parade", 0], // its first pop
  ["sleigh", 560],
  ["herd", 1150],
  ["whirl", 1400],
  ["northstar", 900],
];
for (const [e, ms] of LOOKS)
  test(`how ${e} looks`, async ({ page }, info) => {
    await open(page);
    const dots = await page.evaluate(
      ([e, gift, ms, top]) =>
        new Promise<number[]>((resolve) => {
          const scene = window.game.scene.getScene("night") as NightScene;
          const { night: n } = scene;
          n.safe = n.cookies.wait = n.spawnIn = n.marchIn = 1e9;
          n.joy = -Infinity;
          n.horde.alive.fill(0);
          n.tiers[gift] = top;
          n.tiers[e] = 1;
          for (let a = 0; a < (e === "garland" ? 0 : 40); a++) {
            const r = 50 + (a % 4) * 22;
            const i = n.horde.spawnAt(n.wichtel.x + Math.cos(a) * r, n.wichtel.y + Math.sin(a) * r * 0.8);
            n.horde.grump[i] = n.horde.full[i] = 999;
          }
          const trail = scene.children.list.find(
            (o) =>
              o.type === "ParticleEmitter" &&
              (o as Phaser.GameObjects.Particles.ParticleEmitter).texture.key === "puff" &&
              (o as Phaser.GameObjects.Particles.ParticleEmitter).depth === 1e5 - 5,
          ) as Phaser.GameObjects.Particles.ParticleEmitter;
          const from = n.clock;
          const { x } = n.wichtel;
          const look = () => {
            if (e === "garland") n.wichtel.x = x + (n.clock - from) * 16; // a slow walk leaves its baubles in a row
            if (
              n.clock - from < ms / 1000 ||
              (e === "parade" && !(n.toy.since[0] > 0.18 && n.toy.since[0] < 1))
            )
              return;
            window.game.events.off("postrender", look);
            const near = [0, 0]; // trail dots by each cane
            trail.forEachAlive((p) => {
              for (const k of [0, 1])
                if (Math.hypot(p.x - n.cane.x[k], p.y + 8 - n.cane.y[k]) < 30) near[k]++;
            }, null);
            scene.scene.pause();
            resolve(near);
          };
          window.game.events.on("postrender", look);
        }),
      [e, EVOLUTIONS[e][0], ms, TOP] as const,
    );
    await shot(page, info, e);
    if (e === "whirl") for (const near of dots) expect(near).toBeGreaterThan(3);
  });
