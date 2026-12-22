import { expect, test } from "@playwright/test";
import "../../tests/game";
import type { HomeScene } from "./home/scene";
import { go, hutWith, open, shot, win } from "./steps";
import type { NightScene } from "./night/scene";
import { WEARS } from "./night/wear";

test("he hops on the sled, sits in it, and the grumps in its way somersault", async ({ page }, info) => {
  await open(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.horde.alive.fill(0);
    n.spawnIn = n.marchIn = n.cookies.wait = 1e9;
    n.joy = -Infinity;
    n.clock = 90;
    n.chimney.delivered = 1;
  });
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).treats.toboggan.sled.visible,
  );
  await page.waitForTimeout(400);
  await shot(page, info, "sled-waits");
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    const { sled: s, wichtel: w, chimney: c, horde } = n;
    const way = Math.atan2(c.sleighY - s.y, c.sleighX - s.x);
    for (let k = 0; k < 6; k++)
      horde.spawnAt(s.x + Math.cos(way) * (130 + 22 * k), s.y + Math.sin(way) * (130 + 22 * k));
    [w.x, w.y] = [w.prevX, w.prevY] = [s.x, s.y];
  });
  await page.waitForFunction(() =>
    (window.game.scene.getScene("night") as NightScene).night.sled.tumbles.some((t) => t > 0.2 && t < 0.5),
  );
  await shot(page, info, "sled-ride");
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.sled.riding === 0,
  );
  const { calmed, turned, sled } = await page.evaluate(async () => {
    await new Promise((done) => setTimeout(done, 900));
    const { crowd, night: n, treats } = window.game.scene.getScene("night") as NightScene;
    const { images } = crowd as unknown as { images: Phaser.GameObjects.Image[] };
    return {
      calmed: n.pacified,
      turned: images.some((i) => i.angle !== 0),
      sled: treats.toboggan.sled.visible,
    };
  });
  expect(calmed).toBeGreaterThanOrEqual(3);
  expect([turned, sled]).toEqual([false, false]); // everyone is upright again, and the sled is gone
});

test("a tap on a snowman knocks its hat off, and it puts it on again; Space does too", async ({
  page,
}, info) => {
  await open(page);
  const man = await page.evaluate(async () => {
    const scene = window.game.scene.getScene("night") as NightScene;
    const { night: n } = scene;
    n.safe = 1e9;
    n.horde.alive.fill(0);
    n.spawnIn = n.marchIn = Infinity;
    for (let y = 200; y < 1500; y += 180)
      for (let x = 200; x < 1500; x += 300) {
        [n.wichtel.x, n.wichtel.y] = [n.wichtel.prevX, n.wichtel.prevY] = [x, y];
        for (let k = 0; k < 4; k++) await new Promise((done) => requestAnimationFrame(done));
        const found = scene.children.list.find((o) => {
          const { visible, texture, x: px, y: py } = o as Phaser.GameObjects.Image;
          return (
            visible && /^snowman(-\d)?$/.test(texture?.key.split("~")[0]) && Math.hypot(px - x, py - y) < 120
          );
        }) as Phaser.GameObjects.Image | undefined;
        if (!found) continue;
        n.wichtel.x = n.wichtel.prevX = found.x + 70;
        n.wichtel.y = n.wichtel.prevY = found.y + 8;
        await new Promise((done) => setTimeout(done, 900)); // the camera settles
        const cam = scene.cameras.main;
        const zoom = scene.game.canvas.getBoundingClientRect().width / scene.scale.width;
        return { x: (found.x - cam.scrollX) * zoom, y: (found.y - 9 - cam.scrollY) * zoom };
      }
    throw new Error("no snowman found");
  });
  const bare = () =>
    page.evaluate(() =>
      (window.game.scene.getScene("night") as NightScene).children.list.some((o) => {
        const { visible, texture } = o as Phaser.GameObjects.Image;
        return visible && /^snowman.*~2$/.test(texture?.key ?? "");
      }),
    );
  for (const how of ["tap", "space"]) {
    await expect.poll(bare, { timeout: 8000 }).toBe(false); // the Space that opened the night may have thrown one
    if (how === "tap") await page.mouse.click(man.x, man.y);
    else await page.keyboard.press("Space");
    await expect.poll(bare).toBe(true);
    await page.waitForTimeout(how === "tap" ? 250 : 900);
    await shot(page, info, `snowman-${how}`);
    await expect.poll(bare, { timeout: 8000 }).toBe(false);
  }
});

test("cosy mode, turned on in the hut, is kept and wakes him once with every mug full", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":1,"met":1,"frost":1}');
  await page.keyboard.press("b");
  await page.waitForTimeout(100);
  await shot(page, info, "cosy");
  expect(
    await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).tell.line.text),
  ).toContain("fresh cocoa wakes him");
  expect(
    await page.evaluate(() => {
      const { cosy, frost } = (window.game.scene.getScene("home") as HomeScene).stash;
      return [cosy, frost];
    }),
  ).toEqual([true, 0]);
  await go(page);
  const night = await page.evaluate(async () => {
    const { night: n, hud } = window.game.scene.getScene("night") as NightScene;
    n.cocoa = 1;
    hud.show(1);
    n.safe = 0;
    n.horde.spawnAt(n.wichtel.x + 2, n.wichtel.y);
    await new Promise((done) => setTimeout(done, 500));
    const seen = { row: hud.mugs.over.visible, chimes: window.sound.played.cocoa };
    return { ...seen, asleep: n.asleep, full: n.cocoa === n.mugs, woken: n.wakes === 0, safe: n.safe > 0 };
  });
  await shot(page, info, "cosy-wakes");
  expect(night).toEqual({ row: true, chimes: 1, asleep: false, full: true, woken: true, safe: true }); // he was bumped
});

for (const locale of ["en-GB", "de-DE"])
  test.describe(`in ${locale}`, () => {
    test.use({ locale, viewport: { width: 960, height: 540 } });
    test("the hut's signs leave its title and each other free after six won nights, whatever he wears", async ({
      page,
    }, info) => {
      const covered = () =>
        page.evaluate(() => {
          const texts: Phaser.GameObjects.Text[] = [];
          const walk = (list: Phaser.GameObjects.GameObject[]) => {
            for (const o of list)
              if (o.type === "Text") texts.push(o as Phaser.GameObjects.Text);
              else if (o.type === "Container") walk((o as Phaser.GameObjects.Container).list);
          };
          walk(window.game.scene.getScene("home").children.list);
          const { corner } = window.game.scene.getScene("home") as HomeScene;
          const links = corner.signs.map(({ plate, word }) => ({
            text: word.text,
            box: plate.getBounds(),
            word,
          }));
          const others = texts
            .filter((o) => o.visible && o.text && !links.some((l) => l.word === o))
            .map((o) => ({ text: o.text, box: o.getBounds() }));
          const hits = links.flatMap((a) =>
            [...links.filter((b) => b !== a), ...others]
              .filter(
                ({ box: q }) =>
                  a.box.x < q.right && q.x < a.box.right && a.box.y < q.bottom && q.y < a.box.bottom,
              )
              .map((b) => `${a.text} on ${b.text}`),
          );
          return { links: links.length, hits };
        });
      for (let wear = 0; wear < WEARS.length; wear++) {
        await hutWith(page, `{"crumbs":900,"nights":"all","met":5,"wear":${wear}}`);
        if (wear < 2) await page.keyboard.press("b");
        if (wear === 1) await page.keyboard.press("k");
        expect(await covered()).toEqual({ links: 5, hits: [] });
        await shot(page, info, `links-${wear}`);
      }
    });
  });

test("the smiles' plate is gone once the night is won, and under the cards", async ({ page }) => {
  await open(page);
  const alpha = () =>
    page.evaluate(() => (window.game.scene.getScene("night") as NightScene).chain.text.alpha);
  const chain = () =>
    page.evaluate(() => {
      const { chain, night: n } = window.game.scene.getScene("night") as NightScene;
      n.safe = 1e9;
      n.joy = -Infinity;
      n.pacified += 12; // twelve at once
      chain.streak.count = 12;
    });
  await chain();
  await expect.poll(alpha).toBe(1); // a control: it shows
  await page.keyboard.press("Escape");
  await expect.poll(alpha).toBe(0);
  await page.waitForTimeout(700); // the menu ignores keys for a moment
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => window.game.scene.isActive("night"));
  await chain();
  await win(page);
  expect(await alpha()).toBe(0);
});

test("the sauna's sign hangs under the strip, not behind it", async ({ page }, info) => {
  await open(page);
  const free = await page.evaluate(async () => {
    const scene = window.game.scene.getScene("night") as NightScene;
    const { night: n } = scene;
    n.safe = 1e9;
    n.joy = -Infinity;
    n.cocoa = 2;
    n.sauna.stands = true;
    n.sauna.x = n.wichtel.x;
    n.sauna.y = scene.cameras.main.scrollY + 40; // near the top edge
    await new Promise((done) => setTimeout(done, 1500)); // his eyelids are up again
    n.sauna.y = scene.cameras.main.scrollY + 40;
    await new Promise((done) => setTimeout(done, 100));
    const { sign } = scene.treats.bath;
    const strip = scene.hud.strip.getBounds();
    return { visible: sign.visible, gap: sign.getBounds().top - scene.cameras.main.scrollY - strip.bottom };
  });
  await shot(page, info, "sauna-sign");
  expect(free.visible).toBe(true);
  expect(free.gap).toBeGreaterThanOrEqual(0);
});
