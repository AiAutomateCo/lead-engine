"use client";

import { useRef, useState } from "react";
import { gsap, MOTION, useGSAP } from "./gsap";
import { bus, isOpen } from "./stage/bus";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const label = (h) => (h % 24 === 0 ? "12 AM" : h === 12 ? "12 PM" : h < 12 ? `${h} AM` : `${h - 12} PM`);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export default function Week() {
  const ref = useRef(null);
  const [hours, setHours] = useState(bus.hours);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const [first, second, third] = gsap.utils.toArray(".week-lines span");
      // wait until the turbine has nearly finished unrolling into the grid
      gsap.from([first, ".week-chart", ".week-hours"], {
        opacity: 0, duration: 0.5, ease: "power2.out",
        scrollTrigger: { trigger: ref.current, start: "top 16%", toggleActions: "play none none reverse" },
      });
      // then scrolling lights the hours: the visitor's first, AutomateCo's after
      bus.mine = bus.theirs = 0;
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: true },
      })
        .from(second, { opacity: 0, duration: 0.6 }, 1)
        .to(bus, { mine: 1, duration: 1.6 }, 1.2)
        .from(third, { opacity: 0, duration: 0.6 }, 4)
        .to(bus, { theirs: 1, duration: 3.2 }, 4.2)
        .to({}, { duration: 1.6 });
      return () => { bus.mine = bus.theirs = 1; };
    });
    mm.add("(prefers-reduced-motion: reduce)", () => { bus.mine = bus.theirs = 1; bus.dirty++; });
  }, { scope: ref });

  function change(patch) {
    const next = { ...hours, ...patch };
    bus.hours = next;
    bus.dirty++;
    setHours(next);
  }

  const mine = (hours.close - hours.open) * hours.days;

  return (
    <section className="week" id="problem" ref={ref} data-stage="week">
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
