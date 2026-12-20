// When, where and how loud the effects of `effects.ts` play, on one AudioContext shared with the music.
import { SFX } from "./effects";
import type { Mood } from "./score";
import { hotkey, recall, remember } from "./settings";
import { clearing } from "./synth";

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

const FAR = 260; // px to the side a sound comes wholly from that side
const WIDE = 0.8; // and how far: never from one ear alone
const ECHO = 0.5; // how loud the clearing answers
// Every effect passes here, straight to the ear and once more as an echo.
const effects = audio.createGain();
effects.gain.value = Math.SQRT2; // what the panner takes off a sound in the middle
effects.connect(master);
const wet = audio.createGain();
wet.gain.value = ECHO;
effects.connect(clearing(audio)).connect(wet).connect(master);

/** The music plays through this, and steps back while a big moment sounds. */
export const bed = audio.createGain();
bed.connect(master);
const BACK = 0.3; // the music's share meanwhile
const BIG: Partial<Record<Sound, number>> = { boss: 1.7, toll: 1.4, deliver: 0.7, evolve: 0.9 }; // s each holds it there

export type Sound = keyof typeof SFX;

/** Whether the game is muted, what the music plays and with what, and how often each sound played; on `window` for tests. */
export const sound = {
  muted,
  mood: "quiet" as Mood,
  tension: 0,
  relieved: false,
  night: 0, // whose tune or march it is
  notes: { kantele: 0, harp: 0, glock: 0, kit: 0 }, // notes each instrument started
  /** How loud the music's bed is, 1 but for a big moment. */
  get bed() {
    return bed.gain.value;
  },
  played: Object.fromEntries(Object.keys(SFX).map((s) => [s, 0])) as Record<Sound, number>,
};

declare global {
  interface Window {
    sound: typeof sound;
  }
}

const GAP = 0.06; // s: the same sound plays at most this often, so a shower of crumbs ticks, not rattles
const RARER: Partial<Record<Sound, number>> = { hit: 0.1, pacify: 0.13 }; // a crowd hit at once crunches and giggles, not hisses
const last = Object.fromEntries(Object.keys(SFX).map((s) => [s, -GAP])) as Record<Sound, number>;

/** `step`: how far up the scale a crumb or a chain sounds, or whose voice a boss has; `dx`: px right of the Wichtel it happens. */
export function play(s: Sound, step = 0, dx = 0) {
  sound.played[s]++;
  // Muted, no audio nodes are made; suspended (before the first input, or an iOS interruption), its
  // clock stands still, so queued tones would all sound at once on resume.
  if (sound.muted || audio.state !== "running" || audio.currentTime - last[s] < (RARER[s] ?? GAP)) return;
  last[s] = audio.currentTime;
  const ear = audio.createStereoPanner();
  ear.pan.value = Math.max(-1, Math.min(1, dx / FAR)) * WIDE;
  ear.connect(effects);
  SFX[s]({ to: ear, at: last[s] }, step);
  const hold = BIG[s];
  if (hold === undefined) return;
  bed.gain.cancelScheduledValues(last[s]);
  bed.gain.setTargetAtTime(BACK, last[s], 0.05);
  bed.gain.setTargetAtTime(1, last[s] + hold, 0.3);
}

/** M or the speaker icon mutes and unmutes every sound, and the choice survives a reload. */
export function toggleMute() {
  sound.muted = !sound.muted;
  master.gain.value = sound.muted ? 0 : LEVEL; // silences what is already ringing
  remember(MUTE_KEY, sound.muted);
}
hotkey("KeyM", toggleMute);
