"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "./gsap";

const HOT = "a, button, summary, select, label, input[type=range]";
const TYPING = "input:not([type=range], [type=radio], [type=checkbox]), iframe";
const REACH = 34; // how close, in px, the pointer gets before a button leans toward it

// Everything that gives the page depth, in one place:
//   data-rise    sheets that tip up into place as they scroll in
//   data-tilt    cards that lean toward the pointer, with data-depth layers sliding over each other
//   data-magnet  and .btn: controls that pull toward the pointer
//   the light and the ring that follow the pointer
// Pointer effects need a real mouse. Nothing here runs when the visitor prefers reduced motion.
export default function Depth() {
  const light = useRef(null);
  const ring = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      gsap.utils.toArray("[data-rise]").forEach((el) => {
        gsap.from(el, {
          rotationX: 32, y: 70, scale: 0.94, transformPerspective: 1300, transformOrigin: "50% 100%", ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top 96%", end: "top 38%", scrub: true },
        });
      });
    });

    mm.add(`(hover: hover) and (pointer: fine) and ${MOTION}`, () => {
      const to = (el, prop, duration) => gsap.quickTo(el, prop, { duration, ease: "power3" });
      const follow = [[light.current, 0.5], [ring.current, 0.2]].map(([el, d]) => [to(el, "x", d), to(el, "y", d)]);
      const at = { x: 0, y: 0, target: null, moved: false, shown: false };

      const near = new Set(); // magnets on screen
      const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target))));
      const pulls = new Map();
      gsap.utils.toArray(".btn, [data-magnet]").forEach((el) => {
        pulls.set(el, { x: to(el, "x", 0.35), y: to(el, "y", 0.35), on: false });
        io.observe(el);
      });
      const tilts = new Map();
      gsap.utils.toArray("[data-tilt]").forEach((el) => {
        gsap.set(el, { transformPerspective: 1200 });
        tilts.set(el, {
          rx: to(el, "rotationX", 0.5), ry: to(el, "rotationY", 0.5),
          layers: [...el.querySelectorAll("[data-depth]")].map((n) => ({ d: +n.dataset.depth, x: to(n, "x", 0.6), y: to(n, "y", 0.6) })),
        });
      });
      let leaning = null;
      const settle = (t) => { t.rx(0); t.ry(0); t.layers.forEach((l) => { l.x(0); l.y(0); }); };

      const tick = () => {
        if (!at.moved) return;
        at.moved = false;
        follow.forEach(([x, y]) => { x(at.x); y(at.y); });

        // read every box first, then write
        const boxes = [...near].map((el) => {
          const r = el.getBoundingClientRect();
          return [pulls.get(el), r, gsap.getProperty(el, "x"), gsap.getProperty(el, "y")];
        });
        const card = at.target?.closest?.("[data-tilt]") ?? null;
        const face = card?.parentElement.getBoundingClientRect();

        for (const [p, r, ox, oy] of boxes) {
          const cx = r.left - ox + r.width / 2, cy = r.top - oy + r.height / 2;
          const on = Math.abs(at.x - cx) < r.width / 2 + REACH && Math.abs(at.y - cy) < r.height / 2 + REACH;
          if (on) { p.x((at.x - cx) * 0.24); p.y((at.y - cy) * 0.34); } else if (p.on) { p.x(0); p.y(0); }
          p.on = on;
        }
        if (leaning && leaning !== card) settle(tilts.get(leaning));
        leaning = card;
        if (card) {
          const t = tilts.get(card);
          const nx = (at.x - face.left) / face.width - 0.5, ny = (at.y - face.top) / face.height - 0.5;
          t.ry(nx * 9); t.rx(ny * -8);
          t.layers.forEach((l) => { l.x(nx * l.d); l.y(ny * l.d); });
        }
      };

      const show = (on) => {
        at.shown = on;
        light.current.classList.toggle("is-shown", on);
        ring.current.classList.toggle("is-shown", on);
      };
      const move = (e) => {
        if (e.pointerType === "touch") return;
        if (!at.shown) { gsap.set([light.current, ring.current], { x: e.clientX, y: e.clientY }); show(true); }
        Object.assign(at, { x: e.clientX, y: e.clientY, target: e.target, moved: true });
      };
      const over = (e) => {
        ring.current.classList.toggle("is-hot", !!e.target.closest?.(HOT));
        ring.current.classList.toggle("is-typing", !!e.target.closest?.(TYPING));
      };
      const press = (e) => ring.current.classList.toggle("is-down", e.type === "pointerdown");
      const leave = () => { show(false); at.target = null; at.x = at.y = -999; at.moved = true; };

      gsap.ticker.add(tick);
      window.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerover", over, { passive: true });
      window.addEventListener("pointerdown", press, { passive: true });
      window.addEventListener("pointerup", press, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      return () => {
        gsap.ticker.remove(tick);
        io.disconnect();
        window.removeEventListener("pointermove", move);
        document.removeEventListener("pointerover", over);
        window.removeEventListener("pointerdown", press);
        window.removeEventListener("pointerup", press);
        document.documentElement.removeEventListener("pointerleave", leave);
        show(false);
      };
    });
  });

  return (
    <div aria-hidden="true">
      <div className="spot" ref={light} />
      <div className="ring" ref={ring} />
    </div>
  );
}
