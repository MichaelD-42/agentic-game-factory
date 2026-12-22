import { expect, test } from "@playwright/test";
import "../../tests/game";

declare global {
  interface Window {
    uploads: number;
  }
}

test("the game starts without sending its sheet of pictures to the graphics card once per picture", async ({
  page,
}) => {
  await page.addInitScript((SHEET) => {
    window.uploads = 0;
    for (const { prototype } of [WebGLRenderingContext, WebGL2RenderingContext])
      prototype.texImage2D = new Proxy(prototype.texImage2D, {
        apply(upload, gl, args) {
          if ((args.at(-1) as { width?: number } | null)?.width === SHEET) window.uploads++;
          Reflect.apply(upload, gl, args);
        },
      });
  }, 2048); // px the sheet is wide, and nothing else
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  const uploads = await page.evaluate(() => window.uploads);
  expect(uploads).toBeGreaterThan(0);
  expect(uploads).toBeLessThan(10);
});
