"use client";

import { useEffect, useRef } from "react";

// A living "voice orb": layered, sine-distorted rings that breathe like a waveform and lean
// toward the pointer, over a faint dot grid. Pure canvas, no 3D library, ~60fps on phones.
// Pauses when off screen or the tab is hidden; draws one still frame for reduced motion.
export default function HeroCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, t = 0;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      // dot grid
      const gap = 28;
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let x = (w % gap) / 2; x < w; x += gap) {
        for (let y = (h % gap) / 2; y < h; y += gap) ctx.fillRect(x, y, 1.2, 1.2);
      }

      const wide = w > 900;
      const cx = wide ? w * 0.74 : w * 0.5;
      const cy = wide ? h * 0.5 : h * 0.3;
      const ox = (pointer.x - 0.5) * 40;
      const oy = (pointer.y - 0.5) * 40;
      const base = Math.min(w, h) * (wide ? 0.27 : 0.32);

      // core glow
      const g = ctx.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, base * 1.6);
      g.addColorStop(0, "rgba(255,92,56,0.35)");
      g.addColorStop(0.45, "rgba(214,40,32,0.12)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const rings = 22;
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < rings; i++) {
        const p = i / rings;
        const r = base * (0.55 + p * 0.75);
        const amp = 6 + 22 * Math.sin(p * Math.PI) * (0.6 + 0.4 * Math.sin(t * 1.3 + i));
        const hue = 8 + p * 30; // red → amber
        ctx.strokeStyle = `hsla(${hue}, 100%, ${58 + p * 10}%, ${0.08 + (1 - p) * 0.22})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 90) {
          const n =
            Math.sin(a * 3 + t * 1.6 + i * 0.35) * 0.5 +
            Math.sin(a * 5 - t * 1.1 + i * 0.2) * 0.3 +
            Math.sin(a * 7 + t * 0.7) * 0.2;
          const rr = r + n * amp;
          const x = cx + ox * (1 - p) + Math.cos(a) * rr;
          const y = cy + oy * (1 - p) + Math.sin(a) * rr;
          a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    }

    function loop() {
      t += 0.012;
      draw();
      if (visible) raf = requestAnimationFrame(loop);
    }

    function onMove(e) {
      const r = canvas.getBoundingClientRect();
      pointer.tx = (e.clientX - r.left) / r.width;
      pointer.ty = (e.clientY - r.top) / r.height;
    }

    resize();
    window.addEventListener("resize", resize);
    if (reduce) {
      draw();
    } else {
      window.addEventListener("pointermove", onMove, { passive: true });
      const io = new IntersectionObserver(([entry]) => {
        const was = visible;
        visible = entry.isIntersecting && !document.hidden;
        if (visible && !was) raf = requestAnimationFrame(loop);
      });
      io.observe(canvas);
      const onVis = () => {
        const was = visible;
        visible = !document.hidden;
        if (visible && !was) raf = requestAnimationFrame(loop);
      };
      document.addEventListener("visibilitychange", onVis);
      raf = requestAnimationFrame(loop);
      return () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", onVis);
      };
    }
    return () => window.removeEventListener("resize", resize);
  }, []);

  return <canvas ref={ref} className="x-canvas" aria-hidden="true" />;
}
