"use client";

import { useState } from "react";
import { useBusiness } from "./business";

const LOOKS = ["Clean", "Bold", "Friendly"];

// A small working example site that uses the visitor's business name.
export default function SitePreview() {
  const { type, biz } = useBusiness();
  const [look, setLook] = useState("Clean");
  const title = biz === "your business" ? "Your business" : biz;

  return (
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
      <figcaption>
        <fieldset className="kinds">
          <legend className="sr">Try a look</legend>
          {LOOKS.map((l) => (
            <label key={l}>
              <input type="radio" name="site-look" checked={l === look} onChange={() => setLook(l)} />
              <span>{l}</span>
            </label>
          ))}
        </fieldset>
      </figcaption>
    </figure>
  );
}
