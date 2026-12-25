"use client";

import { useState } from "react";
import { adTag } from "./ad-tag";
import { setBusiness, useBusiness } from "./components/business";
import { TYPES } from "./components/calls";

// `short` leaves out what an ad page already knows: the service and the trade.
export default function LeadForm({ short }) {
  const { name, type, picked, interest } = useBusiness();
  const [company, setCompany] = useState(null); // null until edited here; until then, follow the demo
  const [kind, setKind] = useState(null);
  const siteOnly = interest === "website";
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    data.consent = data.consent === "on";
    data.ad = adTag();
    if (!data.consent) {
      setError("Please check the box so we can call you.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Something went wrong. Please try again.");
      setStatus("done");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="lead lead-done" role="status">
        <h3>You&apos;re in.</h3>
        <p>{siteOnly ? "We'll call you shortly to talk about your website." : "We'll call you shortly to set up your two free weeks."}</p>
      </div>
    );
  }

  return (
    <form className="lead" onSubmit={onSubmit}>
      {!short && <fieldset className="kinds wide">
        <legend>What are you interested in?</legend>
        {[["receptionist", "AI receptionist"], ["website", "A website"], ["both", "Both"]].map(([v, l]) => (
          <label key={v}>
            <input type="radio" name="interest" value={v} checked={interest === v} onChange={() => setBusiness({ interest: v })} />
            <span>{l}</span>
          </label>
        ))}
      </fieldset>}
      <label className="field">Your name<input name="name" required autoComplete="name" /></label>
      <label className="field">Business name<input name="company" required autoComplete="organization" value={company ?? name} onChange={(e) => setCompany(e.target.value)} /></label>
      <label className="field">Mobile number<input name="phone" type="tel" required autoComplete="tel" /></label>
      <label className="field">Email (optional)<input name="email" type="email" autoComplete="email" /></label>
      {!short && <label className={siteOnly ? "field wide" : "field"}>
        What you do
        <select name="businessType" value={kind ?? (picked ? type.label : "")} onChange={(e) => setKind(e.target.value)}>
          <option value="" disabled>Choose one</option>
          {TYPES.map((t) => <option key={t.id}>{t.label}</option>)}
        </select>
      </label>}
      {!siteOnly && <label className="field">
        Who answers after hours now?
        <select name="afterHours" defaultValue="">
          <option value="" disabled>Choose one</option>
          <option>Voicemail</option>
          <option>My cell</option>
          <option>Answering service</option>
          <option>Office staff</option>
        </select>
      </label>}
      {!siteOnly && <label className={short ? "field" : "field wide"}>
        Missed calls in a busy week?
        <select name="missedCalls" defaultValue="">
          <option value="" disabled>Choose one</option>
          <option>0–5</option>
          <option>6–15</option>
          <option>16+</option>
          <option>Not sure</option>
        </select>
      </label>}
      <label className="consent wide">
        <input type="checkbox" name="consent" required />
        <span>
          I agree that AutomateCo may call or text me at this number, including with AI-generated voice calls,
          about its services. Consent isn&apos;t required to buy anything. Message and data rates may apply.
        </span>
      </label>
      <p className="err wide" role="alert">{error}</p>
      <button className="btn wide" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : siteOnly ? "Ask about a website" : "Start my two free weeks"}
      </button>
    </form>
  );
}
