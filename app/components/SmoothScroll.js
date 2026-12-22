"use client";

import { useEffect, useState } from "react";
import { ReactLenis } from "lenis/react";

// Eased scrolling so the 3D stage moves smoothly with the wheel. Off for reduced motion.
export default function SmoothScroll() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(!window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return on ? <ReactLenis root options={{ lerp: 0.12, anchors: true }} /> : null;
}
