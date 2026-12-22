import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open } from "./steps";
import type { NightScene } from "./night/scene";
import { TOP } from "./night/gifts";
import {
  CAROLER,
  CHARGER,
  GOOSE,
  HUMBUG,
  ICER,
  JACK,
  JUMPER,
  MAX,
  NUTCRACKER,
  SHOOTER,
  SLEEPYHEAD,
  SMOKER,
  SNOWBALLER,
  TIDDLER,
} from "./night/horde";
import { nth } from "./home/nights";

const KINDS = [
  HUMBUG,
  NUTCRACKER,
  CAROLER,
  SNOWBALLER,
  JUMPER,
  CHARGER,
  SHOOTER,
  ICER,
  TIDDLER,
  SLEEPYHEAD,
  SMOKER,
  GOOSE,
  JACK,
];

// Frame-time probe, from `tests/perf.spec.ts` (its header says how it measures): a full horde of every kind, refilled as it is
// calmed, against every gift at its top tier. `busy` ms of extra work a frame is the control.
async function probe(page: Page, busy: number, nights = 0) {
  if (nights === 0) await open(page);
  else {
    await hutWith(page, JSON.stringify({ crumbs: 0, nights, met: nights }));
    await go(page);
  }
  return page.evaluate(
    ([top, busy, kinds]) =>
      new Promise<{ work: number; gap: number; pacified: number; grumps: number; gpu: boolean }>(
        (resolve) => {
          const { night: n } = window.game.scene.getScene("night") as NightScene;
          n.safe = 1e9;
          n.joy = -Infinity;
          for (const gift of Object.keys(n.tiers) as (keyof typeof n.tiers)[]) n.tiers[gift] = top;
          const work: number[] = [];
          const gaps: number[] = [];
          let begin = 0;
          let last = 0;
          const fill = () => {
            begin = performance.now();
            for (let a = n.horde.count; n.horde.count < n.horde.x.length; a++)
              n.horde.spawnAt(
                n.wichtel.x + Math.cos(a) * (60 + (a % 160)),
                n.wichtel.y + Math.sin(a) * 110,
                kinds[a % kinds.length],
              );
            while (performance.now() - begin < busy);
          };
          const done = () => {
            const now = performance.now();
            work.push(now - begin);
            gaps.push(now - last);
            last = now;
            if (work.length < 610) return;
            window.game.events.off("prestep", fill).off("postrender", done);
            const p95 = (all: number[]) => all.slice(10).sort((a, b) => a - b)[570];
            const gl = document.createElement("canvas").getContext("webgl")!;
            const info = gl.getExtension("WEBGL_debug_renderer_info");
            const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "SwiftShader";
            resolve({
              work: p95(work),
              gap: p95(gaps),
              pacified: n.pacified,
              grumps: n.horde.count,
              gpu: !renderer.includes("SwiftShader"),
            });
          };
          window.game.events.on("prestep", fill).on("postrender", done);
        },
      ),
    [TOP, busy, KINDS] as const,
  );
}

async function holds(page: Page, nights: number) {
  test.setTimeout(60_000);
  const { work, gap, pacified, grumps, gpu } = await probe(page, 0, nights);
  console.log(`p95 work ${work.toFixed(1)} ms, frame ${gap.toFixed(1)} ms, ${pacified} pacified, GPU ${gpu}`);
  expect(grumps).toBeGreaterThan(MAX * 0.9);
  expect(work).toBeLessThan(gpu ? 16.7 : 100); // SwiftShader draws on the CPU: there only a stall fails
  if (gpu) expect(gap).toBeLessThan(25); // an occasional dropped frame at most
}

test("200 grumps and every gift stay within the frame budget", ({ page }) => holds(page, 0));

test.describe("on an iPad's screen", () => {
  test.use({ viewport: { width: 1194, height: 834 }, deviceScaleFactor: 2 });

  // the forest's lights and fireflies, the lake's northern lights, and the castle with every elf
  for (const nights of [nth("forest"), nth("lake"), nth("market"), nth("mountain"), nth("castle")])
    test(`night ${nights + 1} with them and its elves stays within it too`, ({ page }) =>
      holds(page, nights));
});

test("the probe sees slow frames", async ({ page }) => {
  test.setTimeout(60_000);
  expect((await probe(page, 22)).work).toBeGreaterThan(16.7);
});

test("every sprite shares one texture, and a prop out of view is not drawn", async ({ page }) => {
  await open(page);
  const { sheets, away } = await page.evaluate(() => {
    const scene = window.game.scene.getScene("night") as NightScene;
    const { x, right } = scene.cameras.main.worldView;
    const { trees } = scene.forest as unknown as { trees: Phaser.GameObjects.Image[] };
    const sheet = (key: string) => scene.textures.get(key).source[0].glTexture;
    return {
      sheets: new Set(["sprites", "humbug-0-0-0", "wichtel-idle", "fir-snowy", "crumb"].map(sheet)).size,
      away: trees.filter((t) => t.visible && (t.x < x - 200 || t.x > right + 200)).length,
    };
  });
  expect(sheets).toBe(1);
  expect(away).toBe(0);
});
