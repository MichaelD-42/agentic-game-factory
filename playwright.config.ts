import { defineConfig } from "@playwright/test";
import { launchOptions } from "./tests/chrome";

/** Folders below dir that hold specs of their own: agent worktrees in .claude/worktrees, each with its own Playwright,
 * and the unit tests' fixture checkouts. A glob needs "/": minimatch reads a backslash as an escape. */
export const ignoredBelow = (dir: string) =>
  [".claude", ".test-fixtures"].map((folder) => `${dir.replaceAll("\\", "/")}/${folder}/**`);

export default defineConfig({
  forbidOnly: true,
  testDir: ".",
  testMatch: "{tests,examples}/**/*.spec.ts",
  testIgnore: ["**/node_modules/**", ...ignoredBelow(import.meta.dirname)],
  reporter: "list",
  use: { headless: true, launchOptions },
  webServer: {
    command: "bun --no-env-file scripts/preview.mjs",
    wait: { stdout: /Preview listening on (?<PLAYWRIGHT_TEST_BASE_URL>http:\/\/127\.0\.0\.1:\d+)/ },
    gracefulShutdown: { signal: "SIGTERM", timeout: 5000 },
  },
});
