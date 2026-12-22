"use client";

import { useEffect, useRef } from "react";
import { bus } from "./stage/bus";

// Fixed canvas behind the page. three.js is loaded after the text is on screen, and if
// WebGL isn't available the page falls back to a still image and a plain week grid.
export default function Stage({ look }) {
  const ref = useRef(null);

  useEffect(() => {
    let stop, gone = false;
    bus.light = document.documentElement.dataset.theme === "light";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./stage/scene")
      .then(({ createStage }) => {
        if (gone) return;
        stop = createStage(ref.current, { reduced, look });
        document.documentElement.classList.add("stage-on");
      })
      .catch((err) => {
        console.warn("3D stage unavailable, using still version.", err);
        document.documentElement.classList.add("stage-off");
      });
    return () => {
      gone = true;
      stop?.();
      document.documentElement.classList.remove("stage-on");
    };
  }, [look]);

  return (
    <div className="stage" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
