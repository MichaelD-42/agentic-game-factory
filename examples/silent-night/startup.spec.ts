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
  await page.addInitScript(() => {
    window.uploads = 0;
    for (const { prototype } of [WebGLRenderingContext, WebGL2RenderingContext])
      prototype.texImage2D = new Proxy(prototype.texImage2D, {
        apply(upload, gl, args) {
          window.uploads++;
          Reflect.apply(upload, gl, args);
        },
      });
  });
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  const uploads = await page.evaluate(() => window.uploads);
  expect(uploads).toBeGreaterThan(0);
  expect(uploads).toBeLessThan(200);
});
