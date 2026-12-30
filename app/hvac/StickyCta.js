"use client";

import { useEffect, useState } from "react";

// The phone-only "Start two free weeks" bar. It stays hidden while the top section,
// which has its own buttons, is on screen.
export default function StickyCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const top = document.getElementById("top");
    if (!top) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { threshold: 0.05 });
    io.observe(top);
    return () => io.disconnect();
  }, []);
  return (
    <a className={`btn hv-sticky${show ? " is-on" : ""}`} href="#pilot" aria-hidden={!show} tabIndex={show ? 0 : -1}>
      Start two free weeks
    </a>
  );
}
