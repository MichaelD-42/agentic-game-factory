import { expect, test, vi } from "vitest";
import { browserSpecs, changedSteps } from "../scripts/changed.mjs";

const before = "a".repeat(40);
const after = "b".repeat(40);
const range = `${before}..${after}`;

test("a new branch selects every push step without asking Git for a diff", () => {
  const readGit = vi.fn(() => "README.md\0");
  expect(changedSteps([`${"0".repeat(40)}..${after}`], readGit)).toBeUndefined();
  expect(readGit).not.toHaveBeenCalled();
});

test.each([`0${before.slice(1)}`, `${before.slice(1)}0`])("a real tip can contain zeroes (%s)", (tip) => {
  expect(changedSteps([`${tip}..${after}`], () => "README.md\0")).toEqual(new Set());
});

test("a source file renamed to Markdown still selects the source checks", () => {
  const steps = changedSteps([range], (args) => {
    expect(args).toEqual(["diff", "--name-only", "--no-renames", "-z", before, after, "--"]);
    return "src/main.ts\0docs/main.md\0";
  });
  expect(steps?.has("TypeScript")).toBe(true);
});

test("a Git diff error selects every push step", () => {
  const steps = changedSteps([range], () => {
    throw new Error("unknown revision");
  });
  expect(steps).toBeUndefined();
});

test("prints why it fell back to every push step", () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    changedSteps([`${"0".repeat(40)}..${after}`]);
    changedSteps([range], () => "package.json\0");
    changedSteps([range], () => {
      throw new Error("unknown revision");
    });
    expect(log.mock.calls.flat()).toEqual([
      "[check] A new branch has no previous remote tip. Running all push checks.",
      "[check] No path rule for package.json. Running all push checks.",
      "[check] Git could not list the changed paths. Running all push checks.",
    ]);
  } finally {
    log.mockRestore();
  }
});

test("handles a newline in a docs asset filename from Git", () => {
  expect(changedSteps([range], () => "docs/line\nbreak.png\0")).toEqual(new Set());
});

/** Answers merge-base, the diff since it and the untracked files, as Git would. */
const repo =
  (/** @type {string} */ diff, untracked = "") =>
  (/** @type {string[]} */ args) =>
    args[0] === "merge-base" ? `${before}\n` : args[0] === "diff" ? diff : untracked;

test("changes only inside games other than the example run their specs and the boot test", () => {
  const readGit = repo(
    "examples/silent-night/main.ts\0",
    "examples/silent-night/walk.spec.ts\0examples/cave/a.ts\0",
  );
  expect(browserSpecs(readGit)).toEqual(["tests/boot.spec.ts", "examples/silent-night/", "examples/cave/"]);
});

test.each([
  "README.md",
  ".claude/rules/git.md",
  ".brain/scripts/distill.py",
  ".brain/.gitignore",
  "unit/changed.test.mjs",
  "scripts/changed.mjs",
  "docs/checks.md",
  ".github/workflows/check.yml",
  "studio/package.json",
])("a change to %s alone runs only the boot test", (file) => {
  expect(browserSpecs(repo(`${file}\0`))).toEqual(["tests/boot.spec.ts"]);
});

test("a game change beside a gate change runs the game's specs", () => {
  expect(browserSpecs(repo("examples/silent-night/main.ts\0scripts/tasks.mjs\0"))).toEqual([
    "tests/boot.spec.ts",
    "examples/silent-night/",
  ]);
});

test.each([
  "examples/present/main.ts",
  "tests/game.ts",
  "package.json",
  "bun.lock",
  "src/main.ts",
  "scripts/preview.mjs",
  "vite.config.ts",
])("a change to %s runs every browser test", (file) => {
  expect(browserSpecs(repo(`examples/silent-night/main.ts\0${file}\0`))).toBeUndefined();
});

test("an untracked file outside a game runs every browser test", () => {
  expect(browserSpecs(repo("examples/silent-night/main.ts\0", "playwright.config.ts\0"))).toBeUndefined();
});

test("a sandbox's device mount over a protected path is no untracked file", () => {
  // The Claude Code sandbox mounts a character device over each protected path that does not exist, such as .bashrc.
  expect(browserSpecs(repo("examples/silent-night/main.ts\0", "/dev/null\0"))).toEqual([
    "tests/boot.spec.ts",
    "examples/silent-night/",
  ]);
});

test("no change, or a Git error, runs every browser test", () => {
  expect(browserSpecs(repo(""))).toBeUndefined();
  expect(
    browserSpecs(() => {
      throw new Error("unknown revision origin/HEAD");
    }),
  ).toBeUndefined();
});
