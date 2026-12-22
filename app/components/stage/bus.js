// Small shared state between the page (React, GSAP) and the 3D stage (three.js).
// The page writes; the stage reads it every frame. Kept outside React so that
// scrolling never re-renders anything.
export const bus = {
  hours: { open: 9, close: 17, days: 5 }, // the visitor's opening hours
  mine: 0, // 0..1, how many of the visitor's hours are lit (scrubbed by GSAP)
  theirs: 0, // 0..1, how many of AutomateCo's hours are lit (scrubbed by GSAP)
  voice: null, // null | "ring" | "ai" | "caller": what the example call is doing
  ringAt: -1, // performance.now() of the last "make it ring"
  light: false, // light theme
  dirty: 0, // bump to force a redraw when motion is reduced
};

export const ring = () => {
  bus.ringAt = performance.now();
};

export function isOpen({ open, close, days }, day, hour) {
  return day < days && hour >= open && hour < close;
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
