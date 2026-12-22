"use client";

import { useEffect, useState } from "react";

const KEY = "automateco.callList.status.v1";
const ACCESS = "automateco.callList.key.v1";
const pretty = (p) => `(${p.slice(0, 3)}) ${p.slice(3, 6)}-${p.slice(6)}`;

export default function CallListClient({ list, template }) {
  const [status, setStatus] = useState({});
  const [sync, setSync] = useState({}); // phone -> "saving" | "saved" | error text
  const [copied, setCopied] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [keyDraft, setKeyDraft] = useState("");

  useEffect(() => {
    try {
      setStatus(JSON.parse(localStorage.getItem(KEY) || "{}"));
      setAccessKey(localStorage.getItem(ACCESS) || "");
    } catch {}
  }, []);

  function mark(phone, value) {
    const next = { ...status, [phone]: value };
    setStatus(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }

  function saveKey(e) {
    e.preventDefault();
    const k = keyDraft.trim();
    setAccessKey(k);
    try {
      localStorage.setItem(ACCESS, k);
    } catch {}
  }

  // Tell Airtable. keepalive lets the request finish while the phone switches to Messages.
  async function logToAirtable(c, action) {
    if (!accessKey) {
      setSync((s) => ({ ...s, [c.phone]: "Not saved: add your access key at the top" }));
      return;
    }
    setSync((s) => ({ ...s, [c.phone]: "saving" }));
    try {
      const res = await fetch("/api/activity", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json", "x-list-key": accessKey },
        body: JSON.stringify({ company: c.name, phone: pretty(c.phone), action }),
      });
      const out = await res.json().catch(() => ({}));
      setSync((s) => ({ ...s, [c.phone]: res.ok ? "saved" : `Not saved: ${out.error || "error"}` }));
    } catch {
      setSync((s) => ({ ...s, [c.phone]: "Not saved: no connection" }));
    }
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
        {!accessKey ? (
          <form className="cl-key" onSubmit={saveKey}>
            <label htmlFor="cl-access">Access key (to save to Airtable)</label>
            <div>
              <input id="cl-access" value={keyDraft} onChange={(e) => setKeyDraft(e.target.value)} autoComplete="off" />
              <button className="cl-btn" type="submit">Save</button>
            </div>
          </form>
        ) : (
          <p className="cl-keyok">
            Saving to Airtable.{" "}
            <button type="button" className="cl-link" onClick={() => setAccessKey("")}>Change key</button>
          </p>
        )}
      </header>
      <ol className="cl-list">
        {list.map((c) => {
          const msg = template.replaceAll("{Company}", c.name);
          const smsHref = `sms:+1${c.phone}?&body=${encodeURIComponent(msg)}`;
          const st = status[c.phone];
          const sy = sync[c.phone];
          return (
            <li key={c.phone} className={st === "texted" ? "is-done" : ""}>
              <div className="cl-info">
                <b>{c.name}</b>
                <span>{pretty(c.phone)} · {c.note}</span>
                {st === "texted" && <span className="cl-tag">Texted</span>}
                {sy === "saving" && <span>Saving to Airtable…</span>}
                {sy === "saved" && <span className="cl-tag">Saved to Airtable</span>}
                {sy && sy !== "saving" && sy !== "saved" && <span className="cl-err">{sy}</span>}
              </div>
              <div className="cl-acts">
                <a className="cl-btn" href={`tel:+1${c.phone}`} onClick={() => logToAirtable(c, "called")}>Call</a>
                <a
                  className="cl-btn red"
                  href={smsHref}
                  onClick={() => {
                    mark(c.phone, "texted");
                    logToAirtable(c, "texted");
                  }}
                >
                  Text
                </a>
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
