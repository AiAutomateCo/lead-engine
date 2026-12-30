"use client";

import { useState } from "react";
import { adTag } from "../ad-tag";

export default function LeadForm() {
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
      if (!res.ok) throw new Error(out.error || "Something went wrong.");
      setStatus("done");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="panel hv-done">
        <h2>You&apos;re in.</h2>
        <p>We&apos;ll call you shortly to set up your two free weeks.</p>
      </div>
    );
  }

  return (
    <form className="panel hv-form" onSubmit={onSubmit}>
      <label>Your name<input className="field" name="name" required autoComplete="name" /></label>
      <label>Company<input className="field" name="company" required autoComplete="organization" /></label>
      <label>Mobile number<input className="field" name="phone" type="tel" required autoComplete="tel" /></label>
      <label>Email<input className="field" name="email" type="email" autoComplete="email" /></label>
      <label>
        Who answers calls after hours now?
        <select className="field" name="afterHours" defaultValue="">
          <option value="" disabled>Choose one</option>
          <option>Voicemail</option>
          <option>My cell</option>
          <option>Answering service</option>
          <option>Office staff</option>
        </select>
      </label>
      <label>
        Missed calls in a busy week?
        <select className="field" name="missedCalls" defaultValue="">
          <option value="" disabled>Choose one</option>
          <option>0–5</option>
          <option>6–15</option>
          <option>16+</option>
          <option>Not sure</option>
        </select>
      </label>
      <label className="hv-consent">
        <input type="checkbox" name="consent" required />
        <span>
          I agree that AutomateCo may call or text me at this number, including with AI-generated voice calls,
          about its services. Consent isn&apos;t required to buy anything. Message and data rates may apply.
        </span>
      </label>
      <p className="hv-err" role="alert">{error}</p>
      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Start two free weeks"}
      </button>
    </form>
  );
}
