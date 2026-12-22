"use client";

import { setBusiness, useBusiness } from "./business";

// Every button that leads to the booking section. It says what the visitor gets,
// and carries what they were looking at, so the section below talks about the same thing.
export default function Cta({ interest = "receptionist", className = "btn", children, onClick }) {
  return (
    <a className={className} href="#book" onClick={() => { setBusiness({ interest }); onClick?.(); }}>{children}</a>
  );
}

// Uses the business name typed into the demo, if there is one.
export function DemoCta() {
  const { name } = useBusiness();
  return <Cta className="btn btn-name"><span>Get this for {name.trim() || "my business"}</span></Cta>;
}
