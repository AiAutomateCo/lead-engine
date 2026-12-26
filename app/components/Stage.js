"use client";

import { useEffect, useRef } from "react";
import { bus } from "./stage/bus";

// start fetching the 3D code right away, without holding up the page
const scene = typeof window === "undefined" ? null : import("./stage/scene");
scene?.catch(() => {}); // a failure is handled below

// Fixed canvas behind the page. three.js is loaded after the text is on screen, and if
// WebGL isn't available the page falls back to a still image and a plain week grid.
export default function Stage({ look }) {
  const ref = useRef(null);
  const night = useRef(null);

  useEffect(() => {
    let stop, gone = false;
    bus.light = document.documentElement.dataset.theme === "light";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scene
      .then(({ createStage }) => {
        if (gone) return;
        stop = createStage(ref.current, { reduced, look, shade: night.current, onReady: () => !gone && document.documentElement.classList.add("stage-on") });
      })
      .catch((err) => {
        console.warn("3D stage unavailable, using still version.", err);
        document.documentElement.classList.add("stage-off");
      });
    return () => {
      gone = true;
      stop?.();
      document.documentElement.classList.remove("stage-on", "stage-flat");
    };
  }, [look]);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("fps")) return;
    let stop, gone = false;
    import("./stage/fps").then(({ showFps }) => { if (!gone) stop = showFps(); });
    return () => { gone = true; stop?.(); };
  }, []);

  return (
    <div className="stage" aria-hidden="true">
      <i ref={night} />
      <canvas ref={ref} />
    </div>
  );
}
