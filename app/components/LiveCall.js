"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

// A scripted example of an after-hours call, played back line by line when it scrolls into view.
const SCRIPT = [
  { who: "ai", text: "Thanks for calling Northside Heating & Air, this is the after-hours line. What's going on?" },
  { who: "caller", text: "Our furnace stopped and it's 58 degrees in here. We've got a newborn." },
  { who: "ai", text: "I'm sorry, let's get someone out fast. Do you smell gas, or is a CO alarm going off?" },
  { who: "caller", text: "No, nothing like that. It just won't kick on." },
  { who: "ai", text: "Okay. I have a tech free at 7:30 tomorrow morning. Emergency diagnostic is $129. Want me to book it?" },
  { who: "caller", text: "Yes please. 4417 N Damen." },
  { who: "ai", text: "You're booked for 7:30am. You'll get a text confirmation in a moment. Stay warm tonight." },
];

export default function LiveCall() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-20% 0px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? SCRIPT.length : 0);
  const [typing, setTyping] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const done = shown >= SCRIPT.length;

  useEffect(() => {
    if (reduce) { setShown(SCRIPT.length); return; }
    if (!inView) return;
    if (done) {
      const id = setTimeout(() => { setShown(0); setSeconds(0); }, 6500);
      return () => clearTimeout(id);
    }
    setTyping(true);
    const len = SCRIPT[shown].text.length;
    const id = setTimeout(() => { setTyping(false); setShown((n) => n + 1); }, shown === 0 ? 900 : 700 + len * 18);
    return () => clearTimeout(id);
  }, [inView, shown, done, reduce]);

  useEffect(() => {
    if (!inView || done || reduce) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [inView, done, reduce]);

  const next = SCRIPT[shown];
  const mm = String(Math.floor(seconds / 60)).padStart(1, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="x-call" ref={ref}>
      <div className="x-call-top">
        <span className={`x-live ${done ? "is-ended" : ""}`}>
          <i /> {done ? "Call ended" : "Live · 10:47 PM"}
        </span>
        <span className="x-mono">{mm}:{ss}</span>
      </div>
      <div className="x-call-body" aria-live="polite">
        {SCRIPT.slice(0, shown).map((m, i) => (
          <p key={i} className={`x-msg ${m.who}`}>
            <b>{m.who === "ai" ? "AI receptionist" : "Caller"}</b>
            {m.text}
          </p>
        ))}
        {typing && next && (
          <p className={`x-msg ${next.who} is-typing`} aria-hidden="true">
            <b>{next.who === "ai" ? "AI receptionist" : "Caller"}</b>
            <span className="x-dots"><i /><i /><i /></span>
          </p>
        )}
      </div>
      <div className={`x-sms ${done ? "is-in" : ""}`} aria-hidden={!done}>
        <div className="x-sms-head"><span>Text to owner</span><span className="x-mono">now</span></div>
        <p>
          <b>New job booked</b> · No heat, furnace won&apos;t start · 4417 N Damen · Tomorrow 7:30am ·
          $129 diagnostic · Newborn in home, priority.
        </p>
      </div>
      <p className="x-call-note">Example call, for illustration. Call the demo line to hear the real thing.</p>
    </div>
  );
}
