"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "./theme";

const MetallicPaint = dynamic(() => import("./react-bits/MetallicPaint"), { ssr: false });

// The name in liquid metal. Plain gradient lettering until the shader is needed, on phones
// (too small to read as liquid, and costly to prepare), or if it can't run.
export default function Wordmark() {
  const ref = useRef(null);
  const theme = useTheme();
  const [font, setFont] = useState(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (ref.current.offsetWidth < 700) return;
      if (!document.createElement("canvas").getContext("webgl2")) return;
      document.fonts.ready.then(() => setFont(getComputedStyle(ref.current).fontFamily.split(",")[0]));
    }, { rootMargin: "500px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div className={`wordmark${font ? " is-liquid" : ""}`} ref={ref} aria-hidden="true">
      <span>AutomateCo</span>
      {font && (
        <MetallicPaint
          key={theme} text="AutomateCo" fontFamily={font} fontWeight={600} scale={1} color={theme === "light" ? "#2f7bff" : "#6fb0ff"}
          density={3} softness={0.12} dispersion={0.25} distortion={0.06} edgeBend={0.7} speed={0.7} mouseTilt={0.4} lightMode={theme === "light"} dpr={1.5}
        />
      )}
    </div>
  );
}
