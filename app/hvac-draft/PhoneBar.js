"use client";

import { useEffect, useState } from "react";
import Cta from "../components/Cta";

// The button that stays at the bottom on phones. It's away while the hero or the sign-up is on screen.
export default function PhoneBar() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setOn(!seen.size);
    });
    for (const id of ["top", "book"]) io.observe(document.getElementById(id));
    return () => io.disconnect();
  }, []);
  return <div className={`phone-bar${on ? " is-on" : ""}`}><Cta>Start two free weeks</Cta></div>;
}
