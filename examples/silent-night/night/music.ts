import { Sampler, Sequencer } from "smplr";
import { audio, master, sound } from "./sound";
import * as score from "./score";
import { NOTCHES } from "./tension";

const VOLUME = 0.12; // under the effects, which carry the news
const FILES = import.meta.glob<string>("../assets/*.mp3", { eager: true, query: "?url", import: "default" });

const bus = audio.createGain();
bus.gain.value = VOLUME;
bus.connect(master);

/** The instrument whose samples are `<name>-<note>.mp3`. */
function instrument(name: keyof typeof sound.notes) {
  const buffers: Record<string, string> = {};
  for (const [path, url] of Object.entries(FILES)) {
    const note = new RegExp(`/${name}-(\\w+)\\.mp3$`).exec(path)?.[1];
    if (note) buffers[note] = url;
  }
  return Sampler(audio, { buffers, destination: bus, onStart: () => sound.notes[name]++ });
}
const kantele = instrument("kantele");
const harp = instrument("harp");
const glock = instrument("glock");
const kit = instrument("kit");

const { NIGHT, GENERAL } = score;
const waltz = Sequencer(audio, { bpm: NIGHT.bpm, loop: true, loopEnd: score.length(NIGHT) })
  .addTrack(kantele, score.tune(NIGHT.melody))
  .addTrack(harp, score.accompany(NIGHT, score.WALTZ))
  .addTrack(glock, score.accompany(NIGHT, score.SPARKLE), { id: "sparkle", muted: true })
  .addTrack(kit, score.accompany(NIGHT, score.SLEIGH), { id: "sleigh", muted: true })
  .addTrack(kit, score.accompany(NIGHT, score.HEART), { id: "heart", muted: true })
  .addTrack(harp, score.accompany(NIGHT, score.DRONE), { id: "drone", muted: true });
const march = Sequencer(audio, { bpm: GENERAL.bpm, loop: true, loopEnd: score.length(GENERAL) })
  .addTrack(kantele, score.tune(GENERAL.melody))
  .addTrack(harp, score.accompany(GENERAL, score.MARCH), { id: "chug" })
  .addTrack(kit, score.accompany(GENERAL, score.DRUMS), { id: "drums" })
  .addTrack(glock, score.accompany(GENERAL, score.SPARKLE), { id: "sparkle", muted: true });

/** A layer at `volume`, 0 to 1; silent, it starts no notes. */
function layer(piece: typeof waltz, id: string, volume: number) {
  if (volume > 0) piece.setTrackVolume(id, volume).unmuteTrack(id);
  else piece.muteTrack(id);
}

/** Each piece's layers; never the tempo, since `smplr` drops or doubles notes when it changes mid-piece. */
function mix(late: boolean, tension: number, relieved: boolean) {
  const swell = 0.5 + tension / NOTCHES / 2; // the first notch is already heard
  const press = tension > 0 ? swell : 0;
  layer(waltz, "sparkle", Number(late || relieved));
  layer(waltz, "sleigh", Number(late));
  layer(waltz, "heart", press);
  layer(waltz, "drone", press);
  layer(march, "chug", swell);
  layer(march, "drums", press);
  layer(march, "sparkle", Number(relieved));
}

const PIECES = { quiet: undefined, calm: waltz, late: waltz, boss: march };

/** Plays what fits the mood and the tension (0 to NOTCHES); called every frame, it acts only on a change. */
export function music(mood: score.Mood, tension = 0, relieved = false) {
  if (mood === sound.mood && tension === sound.tension && relieved === sound.relieved) return;
  sound.mood = mood;
  sound.tension = tension;
  sound.relieved = relieved;
  mix(mood === "late", tension, relieved);
  const piece = PIECES[mood];
  if (piece !== waltz) waltz.stop();
  if (piece !== march) march.stop();
  begin();
}

/** Starts the mood's piece once audio runs: before the first input, Chrome warns about every note. */
function begin() {
  const piece = PIECES[sound.mood];
  if (audio.state === "running" && piece?.state === "stopped") piece.start();
}
audio.addEventListener("statechange", begin);
