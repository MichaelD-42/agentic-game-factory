// Which piece the band plays and how: it follows the night, and changes on a bar line.
import { arrange, barLine, instruments, type Cue } from "./arrange";
import { keepOnly, ready, sample } from "./samples";
import type { Mood, Piece } from "./score";
import { audio, bed, room, sound } from "./sound";
import { Stage } from "./stage";
import { NOTCHES } from "./tension";
import { HOME, TUNES } from "./tunes";

const VOLUME = 0.108; // under the effects, which carry the news
const AHEAD = 0.3; // s notes are handed to the audio clock before they sound
const LATE = 0.1; // s after its time a note is left out: a stalled page must not play them all at once
const SOON = 0.32; // s at least before a change, and before a boss, whose drum roll needs room
const ROLL = 0.9;

const bus = audio.createGain();
bus.gain.value = VOLUME;
bus.connect(bed);
const far = audio.createGain();
far.gain.value = VOLUME;
far.connect(room);

/** Every verse of a piece as notes, its tunes in turn; made once. */
const verses = new Map<Piece, Cue[][]>();
function versesOf(piece: Piece) {
  let all = verses.get(piece);
  if (!all) {
    const { band, bar, figure, second } = piece;
    all = band.verses.map((sections, k) =>
      arrange(k % 2 === 1 && second ? second : piece, bar, figure, sections, band.press),
    );
    verses.set(piece, all);
  }
  return all;
}
const needs = (piece: Piece) => instruments(versesOf(piece).flat());

/** A piece being played, from `start` on the audio clock until `end`. */
class Playing {
  readonly piece: Piece;
  readonly stage: Stage;
  readonly eighth: number;
  end = Infinity;
  private start: number; // of the verse
  private verse = 0;
  private next = 0; // the cue

  constructor(piece: Piece, start: number) {
    this.piece = piece;
    this.start = start;
    this.stage = new Stage(bus, far, piece.band.level);
    this.eighth = 30 / piece.bpm;
  }

  /** Hands on every note due before `until`. */
  play(until: number) {
    const all = versesOf(this.piece);
    for (;;) {
      const cues = all[this.verse];
      const cue = cues[this.next];
      const at = this.start + cue.at * this.eighth;
      if (at >= Math.min(until, this.end - 0.02)) return;
      if (at > audio.currentTime - LATE && this.stage.play(cue, at, this.eighth)) sound.notes[cue.who]++;
      if (++this.next < cues.length) continue;
      this.start += this.bars() * this.piece.bar * this.eighth;
      this.next = 0;
      this.verse = (this.verse + 1) % all.length;
    }
  }

  private bars() {
    const { piece, verse } = this;
    return (verse % 2 === 1 && piece.second ? piece.second : piece).chords.length;
  }

  /** The first bar line at least `wait` s from now. */
  line(wait: number) {
    return barLine(this.start, this.piece.bar * this.eighth, audio.currentTime + wait);
  }

  /** Stops at `end`; its last notes ring out. */
  leave(end: number) {
    this.end = end;
    setTimeout(() => this.stage.close(), (end - audio.currentTime + 6) * 1000);
  }
}

let playing: Playing | undefined;
let leaving: Playing | undefined;

/** The piece for the mood: the hut's, the night's own, in the night or from the hut's music box, or its boss's march. */
function fitting(): Piece | undefined {
  if (sound.mood === "quiet") return undefined;
  if (sound.mood === "home") return HOME;
  return TUNES[sound.night][sound.mood === "boss" ? "boss" : "night"];
}

/** The layers over the band. */
function mix({ stage }: Playing) {
  const { mood, tension, relieved } = sound;
  stage.fade("press", tension > 0 ? 0.45 + (0.55 * tension) / NOTCHES : 0, 0.8);
  stage.fade("late", Number(mood === "late"), 1);
  stage.fade("sparkle", Number(mood === "late" || relieved), 0.6);
}

/** Timpani swelling into a boss's first bar. */
function roll(until: number) {
  const now = audio.currentTime;
  const swell = audio.createGain();
  swell.gain.setValueAtTime(0.03, now);
  swell.gain.exponentialRampToValueAtTime(0.55, until);
  swell.connect(bus);
  swell.connect(far);
  sample(swell, "perc", "roll", now, { volume: 1, long: until - now, ring: 0.3 });
}

/** A win or falling asleep: the last notes ring out and nothing follows. */
function stop() {
  playing?.stage.fade("band", 0, 0.9);
  playing?.leave(audio.currentTime);
  playing = leaving = undefined;
}

function change(to: Piece) {
  const boss = sound.mood === "boss";
  // A night's band is fetched with its boss's, so the march waits for nothing.
  const indoors = sound.mood === "home" || sound.mood === "box"; // no boss comes there
  const all = new Set([...needs(to), ...(indoors ? [] : needs(TUNES[sound.night].boss))]);
  if (!ready(audio, all)) return; // what plays, plays on
  keepOnly(playing ? new Set([...all, ...needs(playing.piece)]) : all);
  const at = playing ? playing.line(boss ? ROLL : SOON) : audio.currentTime + 0.12;
  if (playing && boss) roll(at);
  playing?.leave(at);
  leaving = playing;
  playing = new Playing(to, at);
  sound.key = to.key ?? 0;
  mix(playing);
}

function tick() {
  if (audio.state !== "running") return;
  const to = fitting();
  if (!to) stop();
  else if (to !== playing?.piece) change(to);
  const until = audio.currentTime + AHEAD;
  leaving?.play(until);
  playing?.play(until);
}
setInterval(tick, 60);

/** Plays what fits the mood and the tension (0 to NOTCHES) on `night` (0 for night 1); called every frame, it acts only on
 * a change. */
export function music(mood: Mood, tension = 0, relieved = false, night = 0) {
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
  if (playing) mix(playing);
}
