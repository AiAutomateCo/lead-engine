"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { bus } from "./stage/bus";
import { setBusiness, useBusiness } from "./business";
import { TYPES } from "./calls";

const FIELDS = [["from", "From"], ["needs", "Needs"], ["when", "Booked"], ["note", "Note"]];

// An example call that plays out word by word. The visitor picks a kind of business and can
// type their own name; the 3D stage behind it moves as each side speaks.
export default function CallDemo() {
  const root = useRef(null);
  const log = useRef(null);
  const { name, typeId, type, biz } = useBusiness();
  const [line, setLine] = useState(0); // current line
  const [word, setWord] = useState(0); // words shown on the current line
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const started = useRef(false);

  const lines = useMemo(() => type.lines.map((l) => ({ ...l, words: l.text.replace("{biz}", biz).split(" ") })), [type, biz]);
  const done = line >= lines.length;
  const current = lines[line];
  const speaking = playing && visible && !done && word < current.words.length;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting && !started.current) {
        started.current = true;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setLine(99);
        else setPlaying(true);
      }
    }, { threshold: 0.35 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible || done) return;
    const more = word < current.words.length;
    const pause = more ? (word === 0 ? 420 : 105 + current.words[word - 1].length * 17) : 620;
    const id = setTimeout(() => {
      if (more) setWord(word + 1);
      else { setLine(line + 1); setWord(0); }
    }, pause);
    return () => clearTimeout(id);
  }, [playing, visible, done, line, word, current]);

  useEffect(() => {
    bus.voice = speaking ? current.who : null;
    return () => { bus.voice = null; };
  }, [speaking, current]);

  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [line, word]);

  function restart(id) {
    if (id) setBusiness({ typeId: id, picked: true });
    started.current = true;
    setLine(0);
    setWord(0);
    setPlaying(true);
  }

  const filled = Object.assign({}, ...lines.slice(0, line).map((l) => l.sets || {}));

  return (
    <div className="demo" ref={root}>
      <div className="demo-setup">
        <h2>See how it would answer for you.</h2>
        <label className="field">
          Your business name
          <input value={name} onChange={(e) => setBusiness({ name: e.target.value })} placeholder={type.name} maxLength={40} autoComplete="organization" />
        </label>
        <fieldset className="kinds">
          <legend>What you do</legend>
          {TYPES.map((t) => (
            <label key={t.id}>
              <input type="radio" name="demo-kind" value={t.id} checked={t.id === typeId} onChange={() => restart(t.id)} />
              <span>{t.label}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="demo-call">
        <div className="demo-bar">
          <span>Example call, 9:42 PM</span>
          <button type="button" className="link" onClick={() => (done ? restart() : setPlaying(!playing))}>
            {done ? "Play again" : playing ? "Pause" : "Play"}
          </button>
        </div>

        <ol className="sr">
          {lines.map((l, i) => <li key={i}>{l.who === "ai" ? "AutomateCo" : "Caller"}: {l.words.join(" ")}</li>)}
        </ol>
        <div className="script" ref={log} aria-hidden="true">
          {lines.slice(0, line + 1).map((l, i) => {
            const now = i === line;
            if (now && word === 0) return null;
            return (
              <p key={i} className={`${l.who}${now ? " is-now" : ""}`}>
                <b>{l.who === "ai" ? "AutomateCo" : "Caller"}</b>
                <span>{(now ? l.words.slice(0, word) : l.words).join(" ")}</span>
              </p>
            );
          })}
        </div>

        <div className="sms">
          <p className="sms-top">The text you get</p>
          <dl>
            {FIELDS.map(([k, l]) => (
              <div key={k} className={filled[k] ? "in" : ""}>
                <dt>{l}</dt>
                <dd>{filled[k] ? (k === "from" ? `${filled[k]}, ${type.phone}` : filled[k]) : <i />}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
