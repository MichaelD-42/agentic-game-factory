// Makes the instruments' samples in `assets/band/` from two CC0 libraries (CREDITS.md):
// `bun run examples/silent-night/paint/samples.ts`, which needs ffmpeg and, the first time, the network.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { RECIPES } from "./recipes";

const CACHE = "node_modules/.cache/silent-night-samples/";
const OUT = "examples/silent-night/assets/band/";
const RATE = 44100;

/** The library's own recording, fetched once. */
async function recording(path: string) {
  const file = CACHE + path;
  if (existsSync(file)) return file;
  const [library, ...rest] = path.split("/");
  const at = rest.map(encodeURIComponent).join("/");
  const answer = await fetch(`https://raw.githubusercontent.com/sgossner/${library}/master/${at}`);
  if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, new Uint8Array(await answer.arrayBuffer()));
  return file;
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const [name, { from, seconds, kbps, channels, files }] of Object.entries(RECIPES))
  for (const [note, file, start, cents, gain] of files) {
    const fade = Math.min(0.35, seconds * 0.3);
    const filters = [
      `aresample=${RATE}`,
      `asetrate=${Math.round(RATE * 2 ** (-cents / 1200))}`, // in tune
      `aresample=${RATE}`,
      `volume=${gain}dB`,
      `afade=t=out:st=${seconds - fade}:d=${fade}:curve=qua`,
    ];
    const input = await recording(`${from}${file}.wav`);
    const to = `${OUT}${name}${note && `-${note}`}.mp3`;
    // prettier-ignore
    execFileSync("ffmpeg", ["-v", "error", "-ss", String(start), "-i", input, "-t", String(seconds), "-af", filters.join(","),
      "-ac", String(channels), "-b:a", `${kbps}k`, "-map_metadata", "-1", "-y", to]);
  }
