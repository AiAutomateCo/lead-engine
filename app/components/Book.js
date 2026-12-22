"use client";

import { useEffect, useRef, useState } from "react";
import LeadForm from "../LeadForm";
import { setBusiness, useBusiness } from "./business";
import { useTheme } from "./theme";

const CALENDLY = "https://calendly.com/ai-automateco/automate-co-follow-up";
const COLORS = {
  dark: "background_color=0b2450&text_color=f0f5fc&primary_color=8fc4ff",
  light: "background_color=ffffff&text_color=071c3c&primary_color=1557d6",
};

// The calendar is a page from Calendly, so it's only loaded once the visitor is nearly there.
function Calendar() {
  const box = useRef(null);
  const theme = useTheme();
  const [src, setSrc] = useState(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const picking = useRef(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "900px 0px" });
    io.observe(box.current);
    const onMessage = (e) => {
      if (e.origin === "https://calendly.com" && e.data?.event === "calendly.date_and_time_selected") picking.current = true;
    };
    window.addEventListener("message", onMessage);
    return () => { io.disconnect(); window.removeEventListener("message", onMessage); };
  }, []);

  useEffect(() => {
    if (!near || picking.current) return; // don't reload it under someone who has chosen a time
    setReady(false);
    setSrc(`${CALENDLY}?embed_domain=${window.location.hostname}&embed_type=Inline&hide_gdpr_banner=1&${COLORS[theme]}`);
  }, [near, theme]);

  return (
    <div className="calendar" ref={box}>
      {!ready && <p className="loading">Loading the calendar</p>}
      {src && <iframe src={src} title="Choose a time for your call" onLoad={() => setReady(true)} className={ready ? "is-ready" : ""} />}
    </div>
  );
}

export default function Book({ demoNumber, demoTel }) {
  const { way } = useBusiness();
  return (
    <div className="book">
      <div className="book-copy">
        <h2>Book a <span className="nowrap">15-minute</span> call</h2>
        <p>Tell us how your phone works today. We&apos;ll show you what we&apos;d set up, and you can start the two free weeks from there.</p>
        <p>Want to hear it first? Call the demo line at <a href={demoTel}><span className="nowrap">{demoNumber}</span></a>.</p>
        <div className="book-ring" data-anchor="close" />
      </div>
      <div className="book-panel" data-rise="">
        <fieldset className="kinds ways">
          <legend className="sr">How would you like to talk?</legend>
          {[["time", "Pick a time"], ["call", "Have us call you"]].map(([v, l]) => (
            <label key={v}>
              <input type="radio" name="way" checked={way === v} onChange={() => setBusiness({ way: v })} />
              <span>{l}</span>
            </label>
          ))}
        </fieldset>
        <div hidden={way !== "time"}>
          <Calendar />
          <p className="aside">Calendar not showing? <a href={CALENDLY} target="_blank" rel="noreferrer">Open it in a new tab</a>.</p>
        </div>
        {way === "call" && <LeadForm />}
      </div>
    </div>
  );
}
