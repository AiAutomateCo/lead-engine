"use client";

import { useSyncExternalStore } from "react";
import { bus } from "./stage/bus";

const listeners = new Set();
const root = () => document.documentElement;

export function useTheme() {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    () => (root().dataset.theme === "light" ? "light" : "dark"),
    () => "dark",
  );
}

// Switches theme with a circle that opens from the button, where the browser supports it.
export function setTheme(next, from) {
  const apply = () => {
    root().dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    bus.light = next === "light";
    bus.dirty++;
    listeners.forEach((fn) => fn());
  };
  if (!document.startViewTransition || !from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  const r = from.getBoundingClientRect();
  root().style.setProperty("--tx", `${r.left + r.width / 2}px`);
  root().style.setProperty("--ty", `${r.top + r.height / 2}px`);
  document.startViewTransition(apply);
}
