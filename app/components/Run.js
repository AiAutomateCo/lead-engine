"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { setBusiness, useBusiness } from "./business";
import { DemoCta } from "./Cta";
import { TYPES } from "./calls";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import { buildRun, stateAt } from "./run";
import { bus } from "./stage/bus";

const STAGES = ["Call comes in", "AI answers", "Slot gets booked", "Texts go out"];

// One automation, start to finish. A GSAP tween moves the clock, everything on screen is worked
// out from it, and the visitor can pause or drag through it. The 3D wave behind follows the voices.
// `call` shows one fixed example instead of the picker (its shape is in calls.js); `title` and `ringing` are its words.
export default function Run({ call, title = "Watch it take a call", ringing = "Your phone rings. Nobody's at the desk." }) {
  const root = useRef(null);
  const log = useRef(null);
  const bar = useRef(null);
  const wire = useRef(null);
  const tween = useRef(null);
  const wants = useRef(true); // false once the visitor pauses it
  const { name, typeId, type: picked } = useBusiness();
  const type = call || picked;
  const biz = name.trim() || type.name;
  const run = useMemo(() => buildRun(type), [type]);
  const [view, setView] = useState(() => stateAt(run, 0));
  const [playing, setPlaying] = useState(false);
  const done = view.texts === 2;

  useGSAP(() => {
    const clock = { t: 0 };
    const draw = () => {
      const s = stateAt(run, clock.t);
      setView((v) => (v.key === s.key ? v : s));
      bus.voice = tw.isActive() ? s.voice : null;
      bar.current.value = clock.t;
      bar.current.style.setProperty("--at", (clock.t / run.total).toFixed(3));
      const m = [...run.marks, run.total], i = s.stage;
      gsap.set(wire.current, { scaleX: Math.min(1, (i + (clock.t - m[i]) / (m[i + 1] - m[i])) / 3) });
    };
    const tw = gsap.to(clock, {
      t: run.total, duration: run.total, ease: "none", paused: true, onUpdate: draw,
      onComplete: () => { bus.voice = null; setPlaying(false); },
    });
    tween.current = tw;

    const play = (on) => { on ? tw.play() : tw.pause(); if (!on) bus.voice = null; setPlaying(on); };
    let inView = false;
    const settle = () => {
      if (inView && !document.hidden && wants.current && tw.progress() < 1) play(true);
      else if (tw.isActive()) play(false);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      wants.current = false; // nothing moves by itself: show the finished run
      tw.progress(1);
    } else {
      ScrollTrigger.create({ trigger: ".console", start: "top 72%", end: "bottom 25%", onToggle: (st) => { inView = st.isActive; settle(); } });
      document.addEventListener("visibilitychange", settle);
    }
    draw();
    return () => { document.removeEventListener("visibilitychange", settle); bus.voice = null; };
  }, { dependencies: [run], scope: root, revertOnUpdate: true });

  useEffect(() => { log.current.scrollTop = log.current.scrollHeight; }, [view]);

  function toggle() {
    const tw = tween.current;
    const on = !tw.isActive();
    wants.current = on;
    if (on && tw.progress() === 1) tw.restart(); else tw.paused(!on);
    if (!on) bus.voice = null;
    setPlaying(on);
  }
  function seek(e) {
    wants.current = false;
    tween.current.pause().time(+e.target.value);
    bus.voice = null;
    setPlaying(false);
  }
  function pick(id) {
    wants.current = true;
    setBusiness({ typeId: id, picked: true });
    if (id === typeId) tween.current.restart();
  }

  const say = (words) => words.join(" ").replace("{biz}", biz);
  const { facts } = run;
  const booked = view.stage >= 2;

  return (
    <div className="run" ref={root}>
      <div className="run-setup">
        <h2>{title}</h2>
        <label className="field">
          Your business name
          <input value={name} onChange={(e) => setBusiness({ name: e.target.value })} placeholder={type.name} maxLength={40} autoComplete="organization" />
        </label>
        {!call && <fieldset className="kinds">
          <legend>What you do</legend>
          {TYPES.map((t) => (
            <label key={t.id}>
              <input type="radio" name="demo-kind" value={t.id} checked={t.id === typeId} onChange={() => pick(t.id)} />
              <span>{t.label}</span>
            </label>
          ))}
        </fieldset>}
        <DemoCta />
      </div>

      <div className="console" data-rise="">
        <div className="stages">
          <span className="wire" aria-hidden="true"><i ref={wire} /></span>
          <ol>{STAGES.map((s, i) => <li key={s} className={view.stage > i || done ? "past" : view.stage === i ? "now" : ""}>{s}</li>)}</ol>
        </div>

        {call && <p className="run-tag">Example call</p>}
        <ol className="sr">
          {run.lines.map((l, i) => <li key={i}>{l.who === "ai" ? "AutomateCo" : "Caller"}: {say(l.words)}</li>)}
        </ol>
        <div className="run-body" aria-hidden="true">
          <div className="script" ref={log}>
            {view.stage === 0
              ? <p className="ringing"><b>9:42 PM</b><span>{ringing}</span></p>
              : run.lines.slice(0, view.line + 1).map((l, i) => {
                  const now = i === view.line;
                  if (now && !view.words) return null;
                  return (
                    <p key={i} className={`${l.who}${now ? " is-now" : ""}`}>
                      <b>{l.who === "ai" ? "AutomateCo" : "Caller"}</b>
                      <span>{say(now ? l.words.slice(0, view.words) : l.words)}</span>
                    </p>
                  );
                })}
          </div>

          <div className="results">
            <div className="cal">
              <p className="art-note">Your calendar, {run.day}</p>
              <ul>
                {run.slots.map(({ time, taken }) => (
                  <li key={time} className={taken ? "" : booked ? "slot is-booked" : "slot"}>
                    <time>{time}</time><span>{taken ? "Busy" : booked ? facts.from : "Open"}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`msg out${view.texts > 0 ? " in-view" : ""}`}>
              <b>To you</b>{facts.from}, {facts.when}. {facts.needs}. {facts.note}. {run.phone}
            </div>
            <div className={`msg out${view.texts > 1 ? " in-view" : ""}`}>
              <b>To {facts.from.split(" ")[0]}</b>You&apos;re booked with {biz}: {facts.when}.
            </div>
          </div>
        </div>

        <div className="controls">
          <button type="button" className="play" data-magnet="" onClick={toggle} aria-label={playing ? "Pause the example" : done ? "Play the example again" : "Play the example"}>
            <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M5 3h3.6v14H5zM11.4 3H15v14h-3.6z" /> : <path d="M5 2.6v14.8L17.4 10z" />}
            </svg>
          </button>
          <input ref={bar} type="range" min={0} max={run.total} step={0.1} defaultValue={0} onInput={seek} aria-label="Position in the example" />
          <span>Example call</span>
        </div>
      </div>
    </div>
  );
}
