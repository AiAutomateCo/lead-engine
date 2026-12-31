"use client";

import { useEffect, useRef, useState } from "react";
import LeadForm from "../LeadForm";
import { setBusiness, useBusiness } from "./business";
import { useTheme } from "./theme";

const CALENDLY = "https://calendly.com/ai-automateco/automate-co-follow-up";
const COLORS = {
  dark: "background_color=0a1630&text_color=f2f5f9&primary_color=8fb4f5",
  light: "background_color=c8cfd8&text_color=05080f&primary_color=0f3585",
  black: "background_color=05070b&text_color=f2f5f9&primary_color=6f9dff",
  purple: "background_color=05070b&text_color=f2f5f9&primary_color=b088ff",
  onyx: "background_color=050506&text_color=f2f5f9&primary_color=c9d0d9",
};

// The calendar is a page from Calendly, so it's only loaded once the visitor is nearly there.
function Calendar({ look }) {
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
    setSrc(`${CALENDLY}?embed_domain=${window.location.hostname}&embed_type=Inline&hide_gdpr_banner=1&${COLORS[look || theme]}`);
  }, [near, theme, look]);

  return (
    <div className="calendar" ref={box}>
      {!ready && <p className="loading">Loading the calendar</p>}
      {src && <iframe src={src} title="Choose a time for your call" onLoad={() => setReady(true)} className={ready ? "is-ready" : ""} />}
    </div>
  );
}

export default function Book({ demoNumber, demoTel, look }) {
  const { way, interest } = useBusiness();
  const site = interest === "website";
  return (
    <div className="book">
      <h2 className="book-offer" data-rise="">
        {site ? <>Tell us what you need. <span>We&apos;ll quote it on the call.</span></> : <>Two weeks free. <span>Then you decide.</span></>}
      </h2>
      <div className="book-copy">
        {site ? (
          <p>Pick a time for a 15-minute call. Tell us about your business and what you want the site to do, and we&apos;ll give you a price.</p>
        ) : (
          <>
            <p>Pick a time for a 15-minute call. Tell us what you want off your plate, and we&apos;ll set it up on the number you already have.</p>
            <p>Keep it only if it&apos;s worth it to you. No contract, no card.</p>
          </>
        )}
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
          <Calendar look={look} />
          <p className="aside">Calendar not showing? <a href={CALENDLY} target="_blank" rel="noreferrer">Open it in a new tab</a>.</p>
        </div>
        {way === "call" && <LeadForm />}
      </div>
      <div className="book-try">
        <p>Not ready to talk to us? Talk to the AI. Ask it what your customers ask you. It&apos;s a demo, so nobody&apos;s coming out.</p>
        <a className="btn btn-line" href={demoTel}>Call it now: {demoNumber}</a>
      </div>
    </div>
  );
}
