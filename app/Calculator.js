"use client";

import { useState } from "react";

const money = (n) => "$" + Math.round(n).toLocaleString("en-US");

export default function Calculator() {
  const [missed, setMissed] = useState(8);
  const [job, setJob] = useState(450);
  const [book, setBook] = useState(40);
  const monthly = missed * 4.33 * (book / 100) * job;

  return (
    <div className="calc">
      <div className="calc-inputs">
        <label htmlFor="c-missed">
          <span>Calls you miss in a busy week</span>
          <output>{missed}</output>
          <input id="c-missed" type="range" min="1" max="40" value={missed} onChange={(e) => setMissed(+e.target.value)} />
        </label>
        <label htmlFor="c-book">
          <span>Of those, how many would have booked</span>
          <output>{book}%</output>
          <input id="c-book" type="range" min="10" max="80" step="5" value={book} onChange={(e) => setBook(+e.target.value)} />
        </label>
        <label htmlFor="c-job">
          <span>Average job value</span>
          <output>{money(job)}</output>
          <input id="c-job" type="range" min="100" max="3000" step="25" value={job} onChange={(e) => setJob(+e.target.value)} />
        </label>
      </div>
      <div className="calc-out">
        <div className="calc-big">{money(monthly)}</div>
        <p>a month in jobs going to whoever answered first</p>
        <p className="calc-sum">
          {missed} missed calls × 4.3 weeks × {book}% × {money(job)} = about {money(monthly * 12)} a year
        </p>
      </div>
    </div>
  );
}
