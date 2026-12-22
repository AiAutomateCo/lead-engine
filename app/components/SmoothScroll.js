"use client";

import { ReactLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";

// Buttery inertial scrolling on the landing page. Turned off for people who ask for less motion.
export default function SmoothScroll({ children }) {
  const reduce = useReducedMotion();
  if (reduce) return children;
  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: { offset: -80 } }}>
      {children}
    </ReactLenis>
  );
}
