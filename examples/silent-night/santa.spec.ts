import { expect, test } from "@playwright/test";
import "../../tests/game";
import { hutWith, shot } from "./steps";
import type { HomeScene } from "./home/scene";

test("after the ending Santa stands in the yard, the newest elf says he is free, and nobody moves in again", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":0,"nights":"all","met":5}');
  const santa = await page.evaluate(() => {
    type Shown = { list?: Shown[]; visible?: boolean; texture?: { key: string } };
    const all = (list: Shown[]): Shown[] => list.flatMap((o) => (o.list ? all(o.list) : [o]));
    return all(window.game.scene.getScene("home").children.list as Shown[]).some(
      (o) => o.visible && o.texture?.key.startsWith("santa"),
    );
  });
  expect(santa).toBe(true);
  await shot(page, info, "santa-home");
  const said = await page.evaluate(() => {
    const { says } = window.game.scene.getScene("home") as HomeScene;
    return { text: says?.text ?? "" };
  });
  expect(said.text).not.toContain("moved in");
  expect(said.text).toContain("Santa is free");
  expect(said.text).not.toContain("King waits");
});
