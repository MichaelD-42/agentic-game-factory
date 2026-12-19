import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { ignoredBelow } from "../playwright.config";

vi.mock("../tests/chrome", () => ({ launchOptions: {} }));

// A main checkout and an agent worktree in its .claude/worktrees/, each with this repository's Playwright config and
// one spec, in the git-ignored .test-fixtures/, beside a spec a killed run left there. Only the browser lookup is
// stubbed: listing tests never starts a browser.
mkdirSync(".test-fixtures", { recursive: true });
const main = mkdtempSync(".test-fixtures/playwright-ignore-");
const agent = join(main, ".claude/worktrees/agent");
// Filled in a hook: Vitest runs no afterAll when a test file throws as it loads, and the folder stays.
beforeAll(() => {
  for (const [dir, name] of [
    [main, "main"],
    [agent, "agent"],
  ]) {
    mkdirSync(join(dir, "tests"), { recursive: true });
    cpSync("playwright.config.ts", join(dir, "playwright.config.ts"));
    writeFileSync(join(dir, "tests/chrome.ts"), "export const launchOptions = {};\n");
    writeFileSync(
      join(dir, `tests/${name}.spec.ts`),
      `import { test } from "@playwright/test";\ntest("${name}", () => {});\n`,
    );
  }
  mkdirSync(join(main, ".test-fixtures/killed/tests"), { recursive: true });
  writeFileSync(
    join(main, ".test-fixtures/killed/tests/killed.spec.ts"),
    'import { test } from "@playwright/test";\ntest("killed", () => {});\n',
  );
});
afterAll(() => rmSync(main, { recursive: true, force: true }));

/** @param {string} cwd */
const listed = (cwd) =>
  spawnSync("bun", ["run", "--bun", "playwright", "test", "--list"], { cwd, encoding: "utf8" }).stdout;

test("a checkout under .claude/worktrees/ runs its own specs", { timeout: 30_000 }, () => {
  const out = listed(agent);
  expect(out).toContain("agent.spec.ts");
  expect(out).toContain("Total: 1 test in 1 file");
});

test(
  "the main checkout leaves out the specs of an agent worktree and of leftover fixtures",
  { timeout: 30_000 },
  () => {
    const out = listed(main);
    expect(out).toContain("main.spec.ts");
    expect(out).toContain("Total: 1 test in 1 file");
  },
);

test("on Windows the ignore globs use forward slashes", () => {
  expect(ignoredBelow(String.raw`C:\game`)).toEqual(["C:/game/.claude/**", "C:/game/.test-fixtures/**"]);
});
