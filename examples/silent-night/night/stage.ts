// The band on its stage: every player at a place and a distance, in layers that fade in and out.
import type { Cue, Layer } from "./arrange";
import { PLAYERS, samplesOf, type Who } from "./players";
import { sample } from "./samples";

const LOOSE = 0.011; // s a note may fall beside the beat, and
const UNEVEN = 0.05; // how much louder or softer than written: nobody plays like a clock

export class Stage {
  private readonly dry: AudioNode;
  private readonly wet: AudioNode;
  private readonly levels = new Map<Layer, { share: number; gains: GainNode[] }>();
  private readonly seats = new Map<string, AudioNode>();

  /** `dry` to the ear, `wet` to the hall; `level`: how loud the band is. */
  constructor(dry: AudioNode, wet: AudioNode, level = 1) {
    this.dry = dry;
    this.wet = wet;
    this.fade("band", level);
  }

  /** Brings a layer to `share` of its loudness within about `over` s. */
  fade(layer: Layer, share: number, over = 0) {
    const { context } = this.dry;
    let level = this.levels.get(layer);
    if (!level) {
      const gains = [this.dry, this.wet].map((to) => {
        const gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(to);
        return gain;
      });
      level = { share: 0, gains };
      this.levels.set(layer, level);
    }
    level.share = share;
    for (const { gain } of level.gains)
      if (over > 0) gain.setTargetAtTime(share, context.currentTime, over / 3);
      else gain.value = share;
  }

  private seat(who: Who, layer: Layer) {
    const key = `${layer} ${who}`;
    const known = this.seats.get(key);
    if (known) return known;
    const { pan, hall } = PLAYERS[who];
    const [dry, wet] = this.levels.get(layer)!.gains;
    const seat = dry.context.createStereoPanner();
    seat.pan.value = pan;
    const send = dry.context.createGain();
    send.gain.value = hall;
    seat.connect(dry);
    seat.connect(send).connect(wet);
    this.seats.set(key, seat);
    return seat;
  }

  /** Plays a note at `at` (s), an eighth being `eighth` s long; false where its layer is silent. */
  play({ who, note, long, hard, layer }: Cue, at: number, eighth: number) {
    if (!this.levels.get(layer)?.share) return false;
    const { gain, swell, ring, early } = PLAYERS[who];
    const loose = (Math.random() + Math.random() - 1) * LOOSE;
    const force = hard * (1 + (Math.random() * 2 - 1) * UNEVEN);
    sample(
      this.seat(who, layer),
      samplesOf(who),
      note,
      Math.max(this.dry.context.currentTime, at + loose - early),
      {
        volume: gain * force ** 1.5,
        long: long * eighth,
        swell,
        ring,
        dull: 1800 + 14000 * force * force,
      },
    );
    return true;
  }

  close() {
    for (const { gains } of this.levels.values()) for (const gain of gains) gain.disconnect();
  }
}
