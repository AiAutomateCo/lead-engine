"use client";

import { useEffect, useRef } from "react";
import { bus } from "./stage/bus";

// Fixed canvas behind the page. three.js is loaded after the text is on screen, and if
// WebGL isn't available the page falls back to a still image and a plain week grid.
// `later` waits until the page has finished loading, for pages opened from an ad on a slow phone.
export default function Stage({ look, later }) {
  const ref = useRef(null);

  useEffect(() => {
    let stop, wait, gone = false;
    bus.light = document.documentElement.dataset.theme === "light";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = () => import("./stage/scene")
      .then(({ createStage }) => {
        if (gone) return;
        stop = createStage(ref.current, { reduced, look });
        document.documentElement.classList.add("stage-on");
      })
      .catch((err) => {
        console.warn("3D stage unavailable, using still version.", err);
        document.documentElement.classList.add("stage-off");
      });
    const soon = () => { wait = setTimeout(start, 300); };
    if (!later) start();
    else if (document.readyState === "complete") soon();
    else window.addEventListener("load", soon, { once: true });
    return () => {
      gone = true;
      clearTimeout(wait);
      window.removeEventListener("load", soon);
      stop?.();
      document.documentElement.classList.remove("stage-on");
    };
  }, [look, later]);

  return (
    <div className="stage" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
