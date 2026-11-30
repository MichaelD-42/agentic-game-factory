import { statSync } from "node:fs";
import { git, paths } from "./process.mjs";

/** @type {[RegExp, string[]][]} */
const pathSteps = [
  [/\.md$|^docs\/.*\.(?:mp4|png|webp)$/s, []],
  [
    /^(?:src|starter|examples|public|tests|unit)\/|^index\.html$|^brand\.json$/,
    ["Lint, styles and imports", "Linter overlap", "TypeScript", "Unit tests", "Build", "Links in the build"],
  ],
];

/** @param {string[]} ranges */
export function changedSteps(ranges, readGit = git) {
  /** @param {string} reason */
  const all = (reason) => console.log(`[check] ${reason}. Running all push checks.`);
  /** @type {Set<string>} */
  const selected = new Set();
  for (const range of ranges) {
    const [from, to] = range.split("..");
    if (/^0+$/.test(from)) return all("A new branch has no previous remote tip");
    let files;
    try {
      files = paths(readGit(["diff", "--name-only", "--no-renames", "-z", from, to, "--"]));
    } catch {
      return all("Git could not list the changed paths");
    }
    for (const file of files) {
      const entry = pathSteps.find(([pattern]) => pattern.test(file));
      if (!entry) return all(`No path rule for ${file}`);
      for (const step of entry[1]) selected.add(step);
    }
  }
  return selected;
}

// Paths no browser test plays: docs, agent files and memory, CI, the studio, unit tests and the gate's scripts, all
// but the preview server Playwright starts.
const offStage =
  /\.md$|^(?:docs|unit|studio|\.brain|\.claude|\.codex|\.github)\/|^scripts\/(?!preview\.mjs$)/s;

/**
 * The browser specs a full check runs: where every path changed since `origin/HEAD`, committed or not, lies off
 * stage or in a game folder other than the example's, the boot test and those games' specs; otherwise undefined,
 * every spec.
 */
export function browserSpecs(readGit = git) {
  /** @param {string} reason */
  const all = (reason) => console.log(`[check] ${reason}. Running every browser test.`);
  let files;
  try {
    const base = readGit(["merge-base", "HEAD", "origin/HEAD"]).trim();
    files = [
      ...paths(readGit(["diff", "--name-only", "--no-renames", "-z", base, "--"])),
      // The sandbox mounts a character device over each protected path that does not exist: no file of the checkout.
      ...paths(readGit(["ls-files", "-z", "--others", "--exclude-standard"])).filter(
        (file) => !statSync(file, { throwIfNoEntry: false })?.isCharacterDevice(),
      ),
    ];
  } catch {
    return all("Git could not list the paths changed since origin/HEAD");
  }
  if (!files.length) return all("Nothing changed since origin/HEAD");
  const games = new Set();
  for (const file of files) {
    if (offStage.test(file)) continue;
    const game = /^examples\/([^/]+)\//s.exec(file)?.[1];
    if (!game || game === "present") return all(`${file} lies outside the person's games`);
    games.add(game);
  }
  console.log(`[check] Browser tests: the boot test${[...games].map((game) => ` and ${game}'s`).join("")}.`);
  return ["tests/boot.spec.ts", ...[...games].map((game) => `examples/${game}/`)];
}
