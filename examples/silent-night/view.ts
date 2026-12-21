export const ART_W = 480; // the design's art grid: x4 on a 1920x1080 screen
export const ART_H = 270;
export const UPRIGHT = 1.4; // height to width past which a phone stands upright
export const MAX_VIEW = 960; // art px a side at most, so the forest's 1280 px period never shows twice

/**
 * Device pixels per art pixel for a window of w x h device pixels: rounded down, so the view is never
 * smaller than the design, and raised where a side would pass MAX_VIEW, so the canvas fills the window.
 */
export function zoomFor(w: number, h: number) {
  return Math.max(
    1,
    Math.floor(Math.min(w / ART_W, h / ART_H)),
    Math.ceil(w / MAX_VIEW),
    Math.ceil(h / MAX_VIEW),
  );
}
