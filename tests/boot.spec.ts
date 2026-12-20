import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { shoot } from "./game";

// Every game page boots without console errors or warnings and draws more than one colour.
const games = readdirSync("examples").filter((name) => existsSync(`examples/${name}/index.html`));
for (const path of ["/starter/", ...games.map((name) => `/examples/${name}/`)]) {
  test(`${path} boots and renders`, async ({ page }) => {
    const errors: string[] = [];
    // GitHub's runner has no GPU: Chrome there logs four "GPU stall due to ReadPixels" driver warnings per page.
    const driver = /^\[\.WebGL-0x[\da-f]+\]GL Driver Message \(OpenGL, Performance, /;
    page.on("console", (msg) => {
      if (["error", "warning"].includes(msg.type()) && !driver.test(msg.text())) errors.push(msg.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(path);
    const canvas = page.locator("canvas");
    await expect(canvas).toBeVisible();
    await page.waitForTimeout(500);
    await page.waitForFunction(() => !!window.game);
    await shoot(page);
    const colours = await page.evaluate(() => {
      const pixels = window.shot.data;
      const seen = new Set<number>();
      for (let i = 0; i < pixels.length; i += 4)
        seen.add((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2]);
      return seen.size;
    });
    expect(colours).toBeGreaterThan(1);
    expect(errors).toEqual([]);
  });
}

test("/ opens Silent Night at once", async ({ page }) => {
  await page.goto("/");
  await page.waitForURL("**/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
});

test("the link preview's picture is published where both pages name it", async ({ request }) => {
  for (const path of ["/", "/examples/silent-night/"]) {
    const html = await (await request.get(path)).text();
    const image = /og:image"\s+content="[^"]*\/agentic-game-factory(\/[^"]+)"/.exec(html)?.[1];
    const picture = await request.get(image ?? "/missing");
    expect(picture.headers()["content-type"]).toBe("image/webp");
  }
});
