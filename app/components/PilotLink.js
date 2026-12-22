"use client";

import { setBusiness, useBusiness } from "./business";

// "Start free pilot" buttons: make sure the form below is set to the receptionist.
export default function PilotLink({ className = "btn", children }) {
  const { interest } = useBusiness();
  return (
    <a className={className} href="#pilot" onClick={() => interest === "website" && setBusiness({ interest: "receptionist" })}>
      {children}
    </a>
  );
}
