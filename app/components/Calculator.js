"use client";

import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

const PRICE = 450;

function Num({ value, prefix = "", className }) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (reduce) { setDisplay(value); return; }
    const c = animate(display, value, { duration: 0.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setDisplay(v) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce]);
  return <span className={className}>{prefix}{Math.round(display).toLocaleString("en-US")}</span>;
}

function Slider({ label, value, setValue, min, max, step, format }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="x-slider">
      <span className="x-slider-top"><span>{label}</span><output>{format(value)}</output></span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        style={{ "--pct": `${pct}%` }}
      />
    </label>
  );
}

// Lets an owner put in their own numbers and see what unanswered calls cost them in a month.
export default function Calculator() {
  const [missed, setMissed] = useState(8);
  const [book, setBook] = useState(40);
  const [ticket, setTicket] = useState(350);

  const jobs = (missed * 52) / 12 * (book / 100);
  const lost = jobs * ticket;
  const multiple = lost / PRICE;

  return (
    <div className="x-calc" data-spot>
      <div className="x-calc-in">
        <Slider label="Missed calls in a week" value={missed} setValue={setMissed} min={1} max={40} step={1} format={(v) => v} />
        <Slider label="Of those, how many would have booked" value={book} setValue={setBook} min={10} max={90} step={5} format={(v) => `${v}%`} />
        <Slider label="Average ticket" value={ticket} setValue={setTicket} min={100} max={2500} step={50} format={(v) => `$${v.toLocaleString("en-US")}`} />
      </div>
      <div className="x-calc-out">
        <span className="x-eyebrow">Walking to your competitors each month</span>
        <Num value={lost} prefix="$" className="x-big" />
        <p>
          About <b>{Math.round(jobs)}</b> booked jobs a month. The receptionist costs ${PRICE}/month, so catching
          {" "}{multiple >= 1 ? <>those calls is worth <b>{multiple.toFixed(1)}×</b> what it costs.</> : <>even one more job a month covers most of it.</>}
        </p>
        <a className="x-btn primary" href="#pilot">Catch those calls free for 2 weeks</a>
      </div>
    </div>
  );
}
