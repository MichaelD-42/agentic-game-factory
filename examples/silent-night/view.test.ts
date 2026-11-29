import { expect, test } from "vitest";
import { zoomFor } from "./view";

test.each([
  [1920, 1080, 4], // exactly the 480x270 design at x4
  [1280, 720, 2], // rounds down: a 640x360 view, never less field than the design
  [2532, 1170, 4], // phone sideways at dpr 3
  [1170, 2532, 3], // phone upright: raised so the view stays under 960 art px, no dead bars
  [5120, 1440, 6], // ultrawide: raised the same way
  [300, 200, 1], // tiny window: at least 1
])("a %ix%i device-pixel window gets zoom %i", (w, h, zoom) => {
  expect(zoomFor(w, h)).toBe(zoom);
});
