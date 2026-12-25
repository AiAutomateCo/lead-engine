"use client";

import { useEffect, useRef } from "react";
import { createBurner } from "./flame";

// The burner. `on` lights it: straight away if it starts on, or from left to right when it turns on later.
// Until the drawing runs, and for good when it can't or shouldn't, hvac-draft.css shows the same burner as a still picture.
export default function Burner({ on = true, onFail }) {
  const box = useRef(null);
  const live = useRef(null);
  const first = useRef(on);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = box.current.firstElementChild;
    let ro;
    // made when it's nearly on screen, and only drawn while it is
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return live.current?.stop();
      if (!live.current) {
        const burner = createBurner(canvas);
        if (!burner) { io.disconnect(); onFail?.(); return; }
        if (first.current) burner.lit();
        ro = new ResizeObserver(() => { burner.resize(); burner.draw(); });
        ro.observe(canvas);
        live.current = burner;
        box.current.classList.add("is-live");
      }
      live.current.start();
    }, { rootMargin: "120px 0px" });
    io.observe(canvas);
    return () => { io.disconnect(); ro?.disconnect(); live.current?.stop(); };
  }, [onFail]);

  useEffect(() => { if (on && !first.current) live.current?.light(); }, [on]);

  return <div className="burner" ref={box} aria-hidden="true"><canvas /></div>;
}
