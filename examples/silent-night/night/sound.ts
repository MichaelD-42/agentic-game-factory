// The effects as code: short soft blips on one AudioContext, shared with the music (from `examples/present/systems/sound.ts`).
import type { Mood } from "./score";
import { hotkey, recall, remember } from "./settings";

const MUTE_KEY = "silent-night-muted"; // the site's origin is shared with the other games

const muted = recall(MUTE_KEY) ?? false;

const LEVEL = 4; // the whole game's loudness
// Made at load, suspended until the first input; master's gain is the mute.
export const audio = new AudioContext();
export const master = audio.createGain();
master.gain.value = muted ? 0 : LEVEL;
master.connect(audio.destination);

// Phaser reads keys inside its game loop, which autoplay rules may not count as a gesture, so real
// input events resume the context, every kind until it runs (WebKit counts touchend and click, not
// pointerdown); iOS can suspend it again, and the listeners come back then.
const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
const unlock = () => void audio.resume();
const listen = () => {
  for (const gesture of GESTURES)
    if (audio.state === "running") removeEventListener(gesture, unlock, true);
    else addEventListener(gesture, unlock, true); // capturing, so a hotkey that stops its key still unlocks
};
audio.onstatechange = listen;
listen();
// Phaser stops the night in a hidden tab; the music stops with it.
document.addEventListener(
  "visibilitychange",
  () => void (document.hidden ? audio.suspend() : audio.resume()),
);

type Voice = { type: OscillatorType; volume: number };

function tone(frequency: number, start: number, seconds: number, slide: number, voice: Voice) {
  const at = audio.currentTime + start;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = voice.type;
  osc.frequency.setValueAtTime(frequency, at);
  osc.frequency.exponentialRampToValueAtTime(frequency * slide, at + seconds);
  gain.gain.setValueAtTime(voice.volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + seconds);
}

const bells = (notes: number[], step: number, volume = 0.04) =>
  notes.forEach((f, i) => f && tone(f, i * step, step * 1.6, 1, { type: "triangle", volume }));

const C5 = 523;
const D5 = 587;
const E5 = 659;
const F5 = 698;
const G5 = 784;
const C6 = 1047;
const E6 = 1319;
const G6 = 1568;

const FIVE = [0, 2, 4, 7, 9]; // semitones of the pentatonic scale: any two of its notes sound well together
const HIGHEST = 11; // steps up: two octaves over C6
/** The note `step` steps up from C6. */
const scale = (step: number) => {
  const k = Math.min(step, HIGHEST);
  return C6 * 2 ** (Math.floor(k / 5) + FIVE[k % 5] / 12);
};

const jitter = () => 0.95 + Math.random() * 0.1; // ±5 % pitch, so a sound heard hundreds of times a night varies

// Loudness follows how much a moment matters: a mistake or the boss above a reward, the frequent pops lowest.
const SFX = {
  throw: () => tone(620 * jitter(), 0, 0.06, 1.5, { type: "triangle", volume: 0.02 }), // a soft pop, every 0.7 s or faster
  pacify: () => bells([E6 * jitter(), G6], 0.05, 0.025),
  crumb: (step: number) => tone(scale(step), 0, 0.07, 1.02, { type: "sine", volume: 0.025 }), // crumbs caught in a row climb
  chain: (step: number) =>
    bells(
      [0, 2, 4, 5].map((k) => scale(k + step)),
      0.06,
      0.05,
    ), // a chain of smiles: higher the longer it is
  levelUp: () => bells([C5, E5, G5, C6], 0.07),
  bump: () => tone(200, 0, 0.25, 0.4, { type: "sawtooth", volume: 0.06 }),
  deliver: () => bells([E6, C6], 0.2, 0.05), // a doorbell, unlike the level-up's rising run
  boss: () => {
    tone(110, 0, 0.7, 0.85, { type: "sawtooth", volume: 0.07 });
    tone(330, 0.15, 0.6, 0.85, { type: "square", volume: 0.03 }); // phone speakers drop the low horn
  },
  telegraph: () => bells([E5, C6], 0.12, 0.08), // "!": step aside
  charge: () => tone(160, 0, 0.35, 0.4, { type: "sawtooth", volume: 0.07 }),
  lit: () => bells([G5, E6], 0.1, 0.03),
  gift: () => bells([C6, G6], 0.08, 0.04),
  yawn: () => tone(390, 0, 0.8, 0.5, { type: "triangle", volume: 0.04 }), // sleepy, on his last mug
  toll: () => {
    for (const [f, volume] of [
      [262, 0.12],
      [523, 0.07],
      [659, 0.05],
      [1047, 0.03],
    ])
      tone(f, 0, 2.4, 0.99, { type: "sine", volume });
  }, // the great bell: one deep stroke with its overtones
  // the elves' helps
  hush: () => bells([E6, G6, E6, G6], 0.06, 0.04),
  shield: () => tone(1320, 0, 0.3, 0.5, { type: "triangle", volume: 0.07 }), // ice cracks: high, where a lost mug is low
  cocoa: () => bells([C5, G5, C6], 0.09, 0.05),
  choose: () => tone(880, 0, 0.03, 1, { type: "triangle", volume: 0.02 }),
  take: () => bells([G5, C6], 0.06, 0.03),
  evolve: () => bells([G5, C6, E6, G6, 0, C6, E6, G6], 0.07, 0.05), // the night's big payoff: the take's rise, run twice
  refuse: () => tone(180, 0, 0.12, 0.7, { type: "square", volume: 0.02 }),
  door: () => tone(90, 0, 0.3, 1.6, { type: "triangle", volume: 0.06 }),
  // the last line of Silent Night (public domain)
  win: () => bells([C6, 0, G5, 0, E5, 0, G5, 0, 0, F5, D5, 0, C5], 0.16),
  sleep: () => tone(520, 0.15, 0.9, 0.25, { type: "triangle", volume: 0.05 }), // a yawn sliding down, after the last bump's hit
};
export type Sound = keyof typeof SFX;

/** Whether the game is muted, what the music plays and with what, and how often each sound played; on `window` for tests. */
export const sound = {
  muted,
  mood: "quiet" as Mood,
  tension: 0,
  relieved: false,
  night: 0, // whose tune or march it is
  notes: { kantele: 0, harp: 0, glock: 0, kit: 0 }, // notes each instrument started
  played: Object.fromEntries(Object.keys(SFX).map((s) => [s, 0])) as Record<Sound, number>,
};

declare global {
  interface Window {
    sound: typeof sound;
  }
}

const GAP = 0.06; // s: the same sound plays at most this often, so a shower of crumbs ticks, not rattles
const last = Object.fromEntries(Object.keys(SFX).map((s) => [s, -GAP])) as Record<Sound, number>;

/** `step`: how far up the scale a crumb or a chain sounds. */
export function play(s: Sound, step = 0) {
  sound.played[s]++;
  // Muted, no audio nodes are made; suspended (before the first input, or an iOS interruption), its
  // clock stands still, so queued tones would all sound at once on resume.
  if (sound.muted || audio.state !== "running" || audio.currentTime - last[s] < GAP) return;
  last[s] = audio.currentTime;
  SFX[s](step);
}

/** M or the speaker icon mutes and unmutes every sound, and the choice survives a reload. */
export function toggleMute() {
  sound.muted = !sound.muted;
  master.gain.value = sound.muted ? 0 : LEVEL; // silences what is already ringing
  remember(MUTE_KEY, sound.muted);
}
hotkey("KeyM", toggleMute);
