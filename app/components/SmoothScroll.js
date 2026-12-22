"use client";

import "lenis/dist/lenis.css";
import { useEffect, useRef } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "./gsap";

function Sync() {
  useLenis(ScrollTrigger.update);
  return null;
}

// The site's only Lenis instance. GSAP's ticker drives it, so each frame runs in this order:
// Lenis moves the page, ScrollTrigger updates, then the 3D stage draws.
// Lenis turns its own smoothing off when the visitor prefers reduced motion.
export default function SmoothScroll() {
  const ref = useRef(null);
  useEffect(() => {
    const tick = (t) => ref.current?.lenis?.raf(t * 1000);
    gsap.ticker.add(tick, false, true);
    gsap.ticker.lagSmoothing(0);

    // re-measure when the page changes height (an answer opens, the form replaces the calendar)
    let id;
    const ro = new ResizeObserver(() => {
      clearTimeout(id);
      id = setTimeout(() => ScrollTrigger.refresh(), 160);
    });
    ro.observe(document.body);
    return () => { gsap.ticker.remove(tick); ro.disconnect(); clearTimeout(id); };
  }, []);
  return (
    <ReactLenis root ref={ref} options={{ autoRaf: false, lerp: 0.12, anchors: true }}>
      <Sync />
    </ReactLenis>
  );
}
