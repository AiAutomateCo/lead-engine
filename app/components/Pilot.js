"use client";

import LeadForm from "../LeadForm";
import { useBusiness } from "./business";

export default function Pilot({ demoNumber, demoTel }) {
  const { interest } = useBusiness();
  return (
    <>
      <div>
        {interest === "website" ? (
          <>
            <h2>Tell us about the website you need.</h2>
            <p className="big">Leave your number and we&apos;ll call you to talk it through.</p>
          </>
        ) : (
          <>
            <h2>Try it on real calls for two weeks, free.</h2>
            <p className="big">No contract and no card. If you keep it, it&apos;s $450 a month. If you don&apos;t, we turn it off.</p>
            <p>Want to talk to it first? Call <a href={demoTel}>{demoNumber}</a>.</p>
          </>
        )}
      </div>
      <LeadForm />
    </>
  );
}
