"use client";

import { useState } from "react";
import Cta from "./Cta";

const PRICE = 450;
const usd = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

function Dial({ label, value, set, min, max, step, show }) {
  return (
    <label className="dial">
      <span>{label}</span>
      <output>{show(value)}</output>
      <input
        type="range" min={min} max={max} step={step} value={value} aria-valuetext={String(show(value))}
        onChange={(e) => set(Number(e.target.value))}
        style={{ "--at": (value - min) / (max - min) }}
      />
    </label>
  );
}

// Owners put in their own numbers. Everything shown is worked out from what they enter.
// `start` is what one is worth before they touch it, and `unit` is what they call it.
export default function Calculator({ start = 350, unit = "booking" }) {
  const [missed, setMissed] = useState(8);
  const [share, setShare] = useState(40);
  const [worth, setWorth] = useState(start);

  const lost = ((missed * 52) / 12) * (share / 100) * worth;
  const need = Math.ceil(PRICE / worth);

  return (
    <div className="calc" data-rise="">
      <div className="calc-in">
        <Dial label="Calls you miss in a week" value={missed} set={setMissed} min={1} max={40} step={1} show={(v) => v} />
        <Dial label="Callers who would have booked" value={share} set={setShare} min={5} max={90} step={5} show={(v) => `${v}%`} />
        <Dial label={`What a ${unit} is worth`} value={worth} set={setWorth} min={50} max={2500} step={50} show={usd} />
      </div>
      <div className="calc-out">
        <p className="calc-sum"><b>{usd(lost)}</b> a month going to voicemail</p>
        <p>
          The AI receptionist is {usd(PRICE)} a month.{" "}
          {lost > PRICE
            ? `At ${usd(worth)} a ${unit}, saving ${need === 1 ? "one" : need} a month covers it.`
            : "At these numbers it wouldn't pay for itself, so you may not need it."}
        </p>
        {lost > PRICE && <Cta>Get those calls answered</Cta>}
      </div>
    </div>
  );
}
