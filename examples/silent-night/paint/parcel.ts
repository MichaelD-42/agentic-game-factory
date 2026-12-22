import { GOLD, type Layer, part, pick, ramp } from "./brush";
import { FROM } from "./faces";

type Paint = (l: Layer) => void;

/** Santa's present, w px wide: a lid, a golden ribbon both ways and a big bow. */
export const present =
  (w: number): Paint =>
  (b) => {
    const h = w * 0.8,
      top = -h / 2 + w * 0.13, // the bow above it counts as well, so it stands on its lower edge
      belt = top + h * 0.62,
      red = ramp("6a1f20 a8302c d9524a f59a7a"),
      half = w / 2;
    part(b, (l) =>
      l.fill(-half + 1, top, half - 1, top + h, (x, y) =>
        Math.abs(x) < w * 0.09 || Math.abs(y - belt) < h * 0.07
          ? pick(GOLD, 0.7 + x / w / 3)
          : pick(red, 0.55 + x / w - (y - top) / h / 4),
      ),
    );
    part(b, (l) =>
      l.fill(-half, top, half, top + h * 0.26, (x) =>
        Math.abs(x) < w * 0.09 ? pick(GOLD, 0.95) : pick(red, 0.75 + x / w / 1.5),
      ),
    );
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.ball([s * w * 0.2, top - w * 0.12], [w * 0.19, w * 0.13], GOLD, FROM);
        l.ball([s * w * 0.2, top - w * 0.11], [w * 0.08, w * 0.05], [red[1]]);
      }
      l.ball([0, top - w * 0.06], [w * 0.08, w * 0.08], GOLD, FROM);
    });
  };
