"use client";

import { useRef } from "react";
import { useLenis } from "lenis/react";
import { ScrollTrigger, useGSAP } from "./gsap";

// Appears after the first screen. The rim fills as you move down the page.
// On touch screens it waits until you scroll back up, so it never sits on what you are reading.
export default function BackToTop() {
  const ref = useRef(null);
  const rim = useRef(null);
  const lenis = useLenis();
  useGSAP(() => {
    const touch = window.matchMedia("(hover: none)").matches;
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (st) => {
        ref.current.classList.toggle("is-shown", st.scroll() > window.innerHeight * 0.9 && (!touch || st.direction < 0 || st.progress > 0.995));
        rim.current.style.strokeDashoffset = (1 - st.progress).toFixed(3);
      },
    });
  });
  return (
    <button ref={ref} type="button" className="to-top" aria-label="Back to top" onClick={() => lenis?.scrollTo(0, { duration: 1.8 })}>
      <svg viewBox="0 0 56 56" aria-hidden="true" fill="none" strokeLinecap="round">
        <circle ref={rim} cx="28" cy="28" r="25.5" pathLength="1" strokeDasharray="1" strokeDashoffset="1" transform="rotate(-90 28 28)" />
        <path d="M28 37V20M20.5 27 28 19.5 35.5 27" />
      </svg>
    </button>
  );
}
