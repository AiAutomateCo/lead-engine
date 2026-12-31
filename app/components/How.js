"use client";

import { useRef, useState } from "react";
import { gsap, MOTION, useGSAP } from "./gsap";

const bars = (n) => Array.from({ length: n }, (_, i) => <i key={i}><b /></i>);

// Set-up, drawn to scale: one bar for the call, fourteen for the free days, then the visitor's choice.
export default function How() {
  const root = useRef(null);
  const [keep, setKeep] = useState(true);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.from(".bars i", {
        rotationY: -180, stagger: 0.12, duration: 0.5, ease: "none",
        scrollTrigger: { trigger: ".steps", start: "top 78%", end: "top 24%", scrub: 0.4 },
      });
    });
  }, { scope: root });

  return (
    <section className="how wrap" id="how" ref={root}>
      <header className="head">
        <h2>One short call, then two free weeks</h2>
      </header>
      <ol className="steps">
        <li>
          <div className="bars" aria-hidden="true">{bars(1)}</div>
          <p className="span">15 minutes</p>
          <h3>We set it up together</h3>
          <p>Tell us which jobs you want automated. We set them up with the number you already have, your prices, your hours and your open slots.</p>
        </li>
        <li>
          <div className="bars" aria-hidden="true">{bars(14)}</div>
          <p className="span">14 days</p>
          <h3>It does real work, free</h3>
          <p>It handles real customers while you&apos;re busy. You get a summary of every call, so you can judge it for yourself.</p>
        </li>
        <li>
          <button type="button" className="lever" role="switch" aria-checked={keep} aria-label="Keep it after the two weeks" onClick={() => setKeep(!keep)}>
            <span>Off</span><i /><span>On</span>
          </button>
          <p className="span">After that</p>
          <h3>You decide</h3>
          <p aria-live="polite">
            {keep
              ? "Leave it on and pay only for what you keep. Cancel any time."
              : "Switch it off and you owe nothing. There's no contract to get out of."}
          </p>
        </li>
      </ol>
    </section>
  );
}
