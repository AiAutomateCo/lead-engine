"use client";

import { useState } from "react";

const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
// How far along each slider is, so the filled part of the track can be drawn in light blue.
const pct = (v, min, max) => ({ "--p": `${((v - min) / (max - min)) * 100}%` });

export default function Calculator() {
  const [missed, setMissed] = useState(8);
  const [job, setJob] = useState(450);
  const [book, setBook] = useState(40);
  const monthly = missed * 4.33 * (book / 100) * job;

  return (
    <div className="hv-calc">
      <div className="hv-calc-in">
        <label htmlFor="c-missed">
          <span>Calls you miss in a busy week</span>
          <output>{missed}</output>
          <input id="c-missed" type="range" min="1" max="40" value={missed} style={pct(missed, 1, 40)} onChange={(e) => setMissed(+e.target.value)} />
        </label>
        <label htmlFor="c-book">
          <span>Callers who would have booked</span>
          <output>{book}%</output>
          <input id="c-book" type="range" min="10" max="80" step="5" value={book} style={pct(book, 10, 80)} onChange={(e) => setBook(+e.target.value)} />
        </label>
        <label htmlFor="c-job">
          <span>What a job is worth</span>
          <output>{money(job)}</output>
          <input id="c-job" type="range" min="100" max="3000" step="25" value={job} style={pct(job, 100, 3000)} onChange={(e) => setJob(+e.target.value)} />
        </label>
      </div>
      <div className="card hv-calc-out">
        <div className="hv-calc-big">{money(monthly)}</div>
        <p>a month going to whoever answered first</p>
        <p className="hv-soft">
          The AI receptionist is $450 a month. At {money(job)} a job, {Math.max(1, Math.ceil(450 / job))} saved {Math.ceil(450 / job) > 1 ? "jobs" : "job"} a month {Math.ceil(450 / job) > 1 ? "cover" : "covers"} it.
        </p>
        <a className="btn btn-silver" href="#pilot">Get those calls answered</a>
      </div>
    </div>
  );
}
