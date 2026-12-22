// What the effects are built from beside the samples: tones, filtered noise and a cartoon voice, each on the context of the node it plays into.

/** The node a sound plays into, when on its context's clock, and how many semitones its bells move. */
export type Out = { to: AudioNode; at: number; key?: number };
type Shape = { start?: number; seconds: number; volume: number };

/** A gain that falls from `volume` to silence; a slow `attack` (s) rises first. */
function fade({ to, at }: Out, { start = 0, seconds, volume }: Shape, attack = 0) {
  const gain = to.context.createGain();
  const from = at + start;
  gain.gain.setValueAtTime(attack > 0 ? 0.0001 : volume, from);
  if (attack > 0) gain.gain.linearRampToValueAtTime(volume, from + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, from + seconds);
  gain.connect(to);
  return gain;
}

/** A pitch gliding from `from` to `till` Hz. */
export function tone(
  o: Out,
  [from, till]: readonly [number, number],
  { type = "sine", ...shape }: Shape & { type?: OscillatorType },
) {
  const osc = o.to.context.createOscillator();
  const at = o.at + (shape.start ?? 0);
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(till, at + shape.seconds);
  osc.connect(fade(o, shape));
  osc.start(at);
  osc.stop(at + shape.seconds);
}

const hisses = new WeakMap<BaseAudioContext, AudioBuffer>();
/** One second of white noise, made once a context. */
function hiss(context: BaseAudioContext) {
  let buffer = hisses.get(context);
  if (!buffer) {
    buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    hisses.set(context, buffer);
  }
  return buffer;
}

/** Noise through a filter gliding from `from` to `till` Hz: snow, crumbs, ice and air. */
export function noise(
  o: Out,
  [from, till]: readonly [number, number],
  { type = "bandpass", q = 1, ...shape }: Shape & { type?: BiquadFilterType; q?: number },
) {
  const { context } = o.to;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const at = o.at + (shape.start ?? 0);
  source.buffer = hiss(context);
  source.loop = true;
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(till, at + shape.seconds);
  source.connect(filter).connect(fade(o, shape));
  source.start(at, Math.random());
  source.stop(at + shape.seconds);
}

// The two lowest resonances of a mouth, in Hz: enough to hear a vowel.
const VOWELS = {
  a: [800, 1250],
  o: [470, 850],
  u: [330, 750],
  i: [300, 2300],
  e: [520, 1800],
  m: [230, 1000],
} as const;
/** A vowel, the pitch it starts and ends on as a share of the voice's, its length and the pause after it, in s. */
export type Syllable = readonly [
  vowel: keyof typeof VOWELS,
  from: number,
  till: number,
  seconds: number,
  pause?: number,
];
/** `size`: below 1 a smaller mouth; `wobble`: how far the pitch trembles, as a share of it; `rate`: how often a second. */
export type Voice = {
  pitch: number;
  volume: number;
  size?: number;
  wobble?: number;
  rate?: number;
  type?: OscillatorType;
};

/** A wordless cartoon voice: a buzz through each vowel's resonances. */
export function speak(
  o: Out,
  said: readonly Syllable[],
  { pitch, volume, size = 1, wobble = 0, rate = 6, type = "sawtooth" }: Voice,
) {
  const { context } = o.to;
  let start = 0;
  for (const [vowel, from, till, seconds, pause = 0.03] of said) {
    const at = o.at + start;
    const buzz = context.createOscillator();
    buzz.type = type;
    buzz.frequency.setValueAtTime(pitch * from, at);
    buzz.frequency.exponentialRampToValueAtTime(pitch * till, at + seconds);
    if (wobble > 0) {
      const tremble = context.createOscillator();
      const depth = context.createGain();
      tremble.frequency.value = rate;
      depth.gain.value = pitch * from * wobble;
      tremble.connect(depth).connect(buzz.frequency);
      tremble.start(at);
      tremble.stop(at + seconds);
    }
    const mouth = fade(o, { start, seconds, volume }, Math.min(0.03, seconds / 4));
    for (const resonance of VOWELS[vowel]) {
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = resonance / size;
      filter.Q.value = 5;
      buzz.connect(filter).connect(mouth);
    }
    buzz.start(at);
    buzz.stop(at + seconds);
    start += seconds + pause;
  }
}

const ECHO = 0.9; // s the snow takes to swallow a sound
/** A snowy clearing's echo: short, and duller as it fades. */
export function clearing(context: BaseAudioContext) {
  const echo = context.createConvolver();
  const length = Math.round(ECHO * context.sampleRate);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side);
    let dull = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      dull += (Math.random() * 2 - 1 - dull) * (0.5 - 0.42 * t);
      data[i] = dull * (1 - t) ** 4;
    }
  }
  echo.buffer = buffer;
  return echo;
}

/** A wooden hall's echo: a short gap, a few early walls, then a tail that dulls as it fades. */
export function hall(context: BaseAudioContext) {
  const { sampleRate } = context;
  const length = Math.round(2.3 * sampleRate);
  const gap = Math.round(0.018 * sampleRate);
  const buffer = context.createBuffer(2, length, sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side);
    let dull = 0;
    for (let i = gap; i < length; i++) {
      const t = i / length;
      dull += (Math.random() * 2 - 1 - dull) * (0.42 - 0.36 * Math.sqrt(t));
      data[i] = dull * Math.exp(-5.2 * t) * Math.min(1, (i - gap) / (0.02 * sampleRate)) * (1 - t);
    }
    // prettier-ignore
    for (const [ms, share] of [[21, 0.5], [33, 0.36], [47, 0.28], [68, 0.2]])
      data[Math.round(((ms + side * 5) / 1000) * sampleRate)] += share * (side ? -1 : 1);
  }
  const echo = context.createConvolver();
  echo.buffer = buffer;
  return echo;
}
