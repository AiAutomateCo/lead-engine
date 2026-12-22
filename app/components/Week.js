"use client";

import { useEffect, useRef, useState } from "react";
import { bus, clamp01, isOpen } from "./stage/bus";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const label = (h) => (h % 24 === 0 ? "12 AM" : h === 12 ? "12 PM" : h < 12 ? `${h} AM` : `${h - 12} PM`);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export default function Week() {
  const ref = useRef(null);
  const [hours, setHours] = useState(bus.hours);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = ref.current.getBoundingClientRect();
      const p = clamp01(-r.top / (r.height - window.innerHeight));
      bus.weekP = p;
      setStep(p > 0.5 ? 2 : p > 0.2 ? 1 : r.top < window.innerHeight * 0.14 ? 0 : -1);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  function change(patch) {
    const next = { ...hours, ...patch };
    bus.hours = next;
    setHours(next);
  }

  const mine = (hours.close - hours.open) * hours.days;

  return (
    <section className="week" id="week" ref={ref} data-step={step}>
      <div className="week-pin">
        <div className="wrap week-in">
          <h2 className="week-lines">
            <span>A week has 168 hours.</span>{" "}
            <span>You cover <b className="you">{mine}</b>.</span>{" "}
            <span>AutomateCo covers the other <b className="us">{168 - mine}</b>.</span>
          </h2>

          <div className="week-chart">
            <div className="week-days" aria-hidden="true">{DAYS.map((d) => <span key={d}>{d}</span>)}</div>
            <div className="week-times" aria-hidden="true"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span></div>
            <div className="week-grid" data-anchor="week" aria-hidden="true">
              {/* still version, shown only when the 3D stage isn't running */}
              {DAYS.map((d, di) => range(0, 23).map((h) => (
                <i key={d + h} className={isOpen(hours, di, h) ? "you" : "us"} style={{ "--d": di + 1, "--h": h + 1 }} />
              )))}
            </div>
          </div>

          <fieldset className="week-hours">
            <legend>Set it to your hours</legend>
            <label><span className="sr">Opening time</span>
              <select value={hours.open} onChange={(e) => change({ open: +e.target.value })}>
                {range(5, 12).map((h) => <option key={h} value={h}>{label(h)}</option>)}
              </select>
            </label>
            <span>to</span>
            <label><span className="sr">Closing time</span>
              <select value={hours.close} onChange={(e) => change({ close: +e.target.value })}>
                {range(13, 24).map((h) => <option key={h} value={h}>{label(h)}</option>)}
              </select>
            </label>
            <label><span className="sr">Days open</span>
              <select value={hours.days} onChange={(e) => change({ days: +e.target.value })}>
                <option value={5}>Monday to Friday</option>
                <option value={6}>Monday to Saturday</option>
                <option value={7}>Every day</option>
              </select>
            </label>
          </fieldset>
        </div>
      </div>
    </section>
  );
}
