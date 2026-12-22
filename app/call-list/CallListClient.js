"use client";

import { useEffect, useState } from "react";

const KEY = "automateco.callList.status.v1";
const pretty = (p) => `(${p.slice(0, 3)}) ${p.slice(3, 6)}-${p.slice(6)}`;

export default function CallListClient({ list, template }) {
  const [status, setStatus] = useState({});
  const [copied, setCopied] = useState("");

  useEffect(() => {
    try {
      setStatus(JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch {}
  }, []);

  function mark(phone, value) {
    const next = { ...status, [phone]: value };
    setStatus(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }

  async function copy(phone, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(phone);
      setTimeout(() => setCopied(""), 1500);
    } catch {}
  }

  const done = list.filter((c) => status[c.phone] === "texted").length;

  return (
    <main className="cl">
      <header className="cl-head">
        <h1>Call list</h1>
        <p>
          Call first. No answer? Tap <b>Text</b>, check the message, hit send. {done} of {list.length} texted.
        </p>
      </header>
      <ol className="cl-list">
        {list.map((c) => {
          const msg = template.replaceAll("{Company}", c.name);
          const smsHref = `sms:+1${c.phone}?&body=${encodeURIComponent(msg)}`;
          const st = status[c.phone];
          return (
            <li key={c.phone} className={st === "texted" ? "is-done" : ""}>
              <div className="cl-info">
                <b>{c.name}</b>
                <span>{pretty(c.phone)} · {c.note}</span>
                {st === "texted" && <span className="cl-tag">Texted</span>}
              </div>
              <div className="cl-acts">
                <a className="cl-btn" href={`tel:+1${c.phone}`}>Call</a>
                <a className="cl-btn red" href={smsHref} onClick={() => mark(c.phone, "texted")}>Text</a>
                <button className="cl-btn ghost" type="button" onClick={() => copy(c.phone, msg)}>
                  {copied === c.phone ? "Copied" : "Copy text"}
                </button>
                {st === "texted" && (
                  <button className="cl-btn ghost" type="button" onClick={() => mark(c.phone, "")}>Undo</button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="cl-foot">
        Send one text per company, by hand, to business numbers only. If anyone replies STOP, never text them again.
      </p>
    </main>
  );
}
