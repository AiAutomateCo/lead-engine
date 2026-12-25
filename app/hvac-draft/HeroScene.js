"use client";

import { useCallback, useEffect, useState } from "react";
import Burner from "./Burner";

const root = () => document.documentElement;

// The picture in the hero: a call comes in, AutomateCo picks up, the job is booked, and the burner lights.
// It plays once. Without scripts, WebGL or motion it's the finished picture; PLAY in page.js decides before the page is drawn.
export default function HeroScene() {
  const [step, setStep] = useState(0); // 0 ringing, 1 picked up, 2 booked
  const still = useCallback(() => { delete root().dataset.hero; }, []);

  useEffect(() => {
    if (root().dataset.hero !== "play") return;
    const timers = [[1, 2100], [2, 3900]].map(([n, ms]) => setTimeout(() => setStep(n), ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="scene" data-step={step}>
      <div className="call-card">
        <p className="call-top"><span>Example call</span><time>9:42 PM</time></p>
        <ol>
          <li><b>Incoming call</b><span>(312) 555-0147</span></li>
          <li><b>AutomateCo picked up</b><span>(312) 555-0147</span></li>
          <li><b>Booked.</b><span>Tomorrow, 7:30 AM</span><span>Nina Cole, furnace out</span></li>
        </ol>
        <p className="call-bar" aria-hidden="true"><i /><i /><i /></p>
      </div>
      <Burner on={step === 2} onFail={still} />
    </div>
  );
}
