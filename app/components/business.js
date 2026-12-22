"use client";

import { useSyncExternalStore } from "react";
import { TYPES } from "./calls";

// What the visitor told us about their business. Typed once, used by the example call,
// the service previews and the form. "way" is how they want to talk: pick a time, or get a call. Stays in the browser tab until they send the form.
let state = { name: "", typeId: "home", picked: false, interest: "receptionist", way: "time" };
const initial = state;
const listeners = new Set();

export function setBusiness(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

export function useBusiness() {
  const s = useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    () => state,
    () => initial,
  );
  const type = TYPES.find((t) => t.id === s.typeId);
  return { ...s, type, biz: s.name.trim() || type.name };
}
