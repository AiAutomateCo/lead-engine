"use client";

// Cards inside get a soft light that follows the pointer (reads --mx / --my in CSS).
export default function Spotlight({ children, className = "" }) {
  function onMove(e) {
    for (const card of e.currentTarget.querySelectorAll("[data-spot]")) {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }
  }
  return (
    <div className={className} onPointerMove={onMove}>
      {children}
    </div>
  );
}
