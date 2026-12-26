// A frame counter for checking a real phone: add ?fps to the address. Nobody else ever loads it.
export function showFps() {
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:10px;bottom:10px;z-index:99;padding:8px 12px;border-radius:10px;background:#000;color:#fff;font:600 16px/1.35 system-ui,sans-serif;white-space:pre;pointer-events:none";
  box.textContent = "measuring";
  document.body.append(box);
  let id, last = 0, since = 0, n = 0, worst = 0, lowest = 999;
  const tick = (now) => {
    id = requestAnimationFrame(tick);
    if (last) { n++; worst = Math.max(worst, now - last); }
    last = now;
    if (!since) since = now;
    if (now - since < 1000) return;
    const fps = Math.round((n * 1000) / (now - since));
    if (now > 6000) lowest = Math.min(lowest, fps); // the first seconds are loading
    const c = document.querySelector(".stage canvas");
    box.textContent = `${fps} frames a second\nlowest ${lowest === 999 ? "-" : lowest}, longest wait ${Math.round(worst)} ms\nsharpness ${(c.width / c.clientWidth).toFixed(2)}`;
    since = now; n = worst = 0;
  };
  id = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(id); box.remove(); };
}
