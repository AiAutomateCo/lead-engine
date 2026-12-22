// Small shared state between the page (React) and the 3D stage (three.js).
// The page writes; the stage reads it every frame. Kept outside React so that
// scrolling never re-renders anything.
export const bus = {
  hours: { open: 9, close: 17, days: 5 }, // the visitor's opening hours
  weekP: 0, // 0..1 progress through the week section
  voice: null, // null | "ai" | "caller": who is speaking in the example call
  ringAt: -1, // performance.now() of the last "make it ring"
  dirty: 0, // bump to force a redraw when motion is reduced
};

export const ring = () => {
  bus.ringAt = performance.now();
};

export function isOpen({ open, close, days }, day, hour) {
  return day < days && hour >= open && hour < close;
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
