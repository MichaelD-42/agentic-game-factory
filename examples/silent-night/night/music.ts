import { Sampler, Sequencer } from "smplr";
import { audio, master, sound } from "./sound";
import * as score from "./score";
import { NOTCHES } from "./tension";
import { TUNES } from "./tunes";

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
const band = { kantele: instrument("kantele"), harp: instrument("harp"), glock: instrument("glock") };
const kit = instrument("kit");

/** The piece's tune, harp and glockenspiel, looped; the glockenspiel waits for its moment. */
function piece(p: score.Piece) {
  return Sequencer(audio, { bpm: p.bpm, loop: true, loopEnd: score.length(p) })
    .addTrack(band[p.lead], score.tune(p.melody))
    .addTrack(band.harp, score.accompany(p, p.figure), { id: "chug" })
    .addTrack(band.glock, score.accompany(p, score.SPARKLE), { id: "sparkle", muted: true });
}
type Playing = ReturnType<typeof piece>;

const nights = TUNES.map(({ night }) => {
  const { sleigh, heart, drone } = score.LAYERS[night.bar];
  return piece(night)
    .addTrack(kit, score.accompany(night, sleigh), { id: "sleigh", muted: true })
    .addTrack(kit, score.accompany(night, heart), { id: "heart", muted: true })
    .addTrack(band.harp, score.accompany(night, drone), { id: "drone", muted: true });
});
const bosses = TUNES.map(({ boss }) =>
  piece(boss).addTrack(kit, score.accompany(boss, score.DRUMS), { id: "drums" }),
);

/** A layer at `volume`, 0 to 1; silent, it starts no notes. */
function layer(to: Playing, id: string, volume: number) {
  if (volume > 0) to.setTrackVolume(id, volume).unmuteTrack(id);
  else to.muteTrack(id);
}

/** The playing piece's layers; never the tempo, since `smplr` drops or doubles notes when it changes mid-piece. */
function mix(to: Playing, { mood, tension, relieved }: typeof sound) {
  const swell = 0.5 + tension / NOTCHES / 2; // the first notch is already heard
  const press = tension > 0 ? swell : 0;
  const late = mood === "late";
  layer(to, "sparkle", Number(late || relieved));
  if (mood === "boss") {
    layer(to, "chug", swell);
    layer(to, "drums", press);
    return;
  }
  layer(to, "sleigh", Number(late));
  layer(to, "heart", press);
  layer(to, "drone", press);
}

/** The piece for the mood: the night's own, or its boss's march. */
const fitting = () =>
  sound.mood === "quiet" ? undefined : (sound.mood === "boss" ? bosses : nights)[sound.night];
let playing: Playing | undefined;

/** Plays what fits the mood and the tension (0 to NOTCHES) on `night` (0 for night 1, whose tune the hut shares);
 * called every frame, it acts only on a change. */
export function music(mood: score.Mood, tension = 0, relieved = false, night = 0) {
  if (
    mood === sound.mood &&
    tension === sound.tension &&
    relieved === sound.relieved &&
    night === sound.night
  )
    return;
  sound.mood = mood;
  sound.tension = tension;
  sound.relieved = relieved;
  sound.night = night;
  const next = fitting();
  if (next !== playing) playing?.stop();
  playing = next;
  if (next) mix(next, sound);
  begin();
}

/** Starts the mood's piece once audio runs: before the first input, Chrome warns about every note. */
function begin() {
  if (audio.state === "running" && playing?.state === "stopped") playing.start();
}
audio.addEventListener("statechange", begin);
