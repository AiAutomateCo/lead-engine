"use client";

import { ring } from "./stage/bus";

// The demo phone link. Hovering or focusing it makes the turbine ring.
export default function RingLink({ children, ...rest }) {
  return <a {...rest} onPointerEnter={ring} onFocus={ring}>{children}</a>;
}
