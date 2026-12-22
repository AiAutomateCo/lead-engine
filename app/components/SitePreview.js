"use client";

import { useState } from "react";
import { setBusiness, useBusiness } from "./business";

const LOOKS = ["Clean", "Bold", "Friendly"];

// A small working example site that uses the visitor's business name.
export default function SitePreview() {
  const { name, type, biz } = useBusiness();
  const [look, setLook] = useState("Clean");
  const title = biz === "your business" ? "Your business" : biz;

  return (
    <div className="web">
      <div className="web-copy">
        <h2>We build websites too.</h2>
        <p className="big">A good site gets people to call. The receptionist makes sure someone answers.</p>
        <label className="field">
          Your business name
          <input value={name} onChange={(e) => setBusiness({ name: e.target.value })} placeholder={type.name} maxLength={40} autoComplete="organization" />
        </label>
        <fieldset className="kinds">
          <legend>Try a look</legend>
          {LOOKS.map((l) => (
            <label key={l}>
              <input type="radio" name="site-look" checked={l === look} onChange={() => setLook(l)} />
              <span>{l}</span>
            </label>
          ))}
        </fieldset>
        <a className="btn" href="#pilot" onClick={() => setBusiness({ interest: "website" })}>Ask about a website</a>
      </div>

      <figure className="frame">
        <div className="mock" data-look={look} role="img" aria-label={`Example website for ${title} in the ${look.toLowerCase()} style`}>
          <div className="mock-top"><b>{title}</b><span className="mock-nav"><i>Services</i><i>About</i><i>Contact</i></span></div>
          <div className="mock-hero" key={look + type.id}>
            <strong>{type.site.head}</strong>
            <span className="mock-act">{type.site.act}</span>
          </div>
          <div className="mock-art"><i /><i /><i /></div>
          <div className="mock-list">{type.site.items.map((s) => <span key={s}>{s}</span>)}</div>
        </div>
        <figcaption>Example only. Yours would be designed for your business.</figcaption>
      </figure>
    </div>
  );
}
