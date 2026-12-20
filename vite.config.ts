import { existsSync, readdirSync, readFileSync } from "node:fs";
import { defineConfig } from "vite";
import BRAND from "./brand.json" with { type: "json" };

// Every game is its own page, examples/<game-name>/index.html; the root page opens Silent Night.
const games = readdirSync("examples")
  .map((name) => `examples/${name}/index.html`)
  .filter((page) => existsSync(page));

// A link preview needs the cover at a fixed address, which the pages' og:image names.
const COVER = "examples/silent-night/cover.webp";

export default defineConfig({
  base: "./",
  // The pages' CSS reads h&w's colours as var(--night) and so on, from the one copy in brand.json.
  plugins: [
    {
      name: "brand",
      transformIndexHtml: () => [
        {
          tag: "style",
          children: `:root{${Object.entries(BRAND.colors)
            .map(([k, v]) => `--${k}:${v}`)
            .join(";")}}`,
          injectTo: "head-prepend",
        },
      ],
    },
    {
      name: "cover",
      generateBundle() {
        this.emitFile({ type: "asset", fileName: COVER, source: readFileSync(COVER) });
      },
    },
  ],
  // Phaser alone is over 1 MB; a single game file of that size is fine for a game.
  build: {
    chunkSizeWarningLimit: 2000,
    // Phaser's MIT and the font's OFL require their notices to ship with the game.
    license: { fileName: "licenses.md" },
    rolldownOptions: {
      input: ["index.html", "starter/index.html", ...games],
    },
  },
});
