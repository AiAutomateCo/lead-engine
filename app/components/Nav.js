"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import Cta from "./Cta";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { ScrollTrigger, useGSAP } from "./gsap";
import { SERVICES, serviceTop } from "./services-data";

const LINKS = [["#problem", "The problem"], ["#how", "How it works"], ["#demo", "Demo"], ["#faq", "Questions"], ["#contact", "Contact"]];

// `bare` is for ad pages: the logo and one button, nothing that leads away.
export default function Nav({ bare }) {
  const ref = useRef(null);
  const lenis = useLenis();
  const [open, setOpen] = useState(null); // null | "services" | "all" (the phone menu)
  const timer = useRef(0);

  useGSAP(() => {
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: (st) => ref.current.classList.toggle("is-scrolled", st.scroll() > 40) });
  }, { scope: ref });

  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      ref.current.querySelector("[aria-expanded=true]")?.focus();
    };
    const away = (e) => { if (!ref.current.contains(e.target)) setOpen(null); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, [open]);

  // a mouse can open the menu by pointing at it; the short delay forgives a slip off the edge
  const hover = (on) => (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen((o) => (on ? "services" : o === "services" ? null : o)), on ? 60 : 180);
  };
  const go = (id) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(null);
    lenis?.scrollTo(serviceTop(id));
  };

  if (bare) {
    return (
      <header className="nav" ref={ref}>
        <div className="wrap nav-in">
          <span className="logo"><Logo id="nav" /></span>
          <Cta className="btn btn-sm">Try it free</Cta>
        </div>
      </header>
    );
  }

  const services = SERVICES.map((s) => (
    <a key={s.id} className="menu-item" href={`#${s.id}`} onClick={go(s.id)}>
      <b>{s.name}</b><span>{s.price}</span><small>{s.short}</small>
    </a>
  ));

  return (
    <header className={`nav${open === "all" ? " is-open" : ""}`} ref={ref}>
      <div className="wrap nav-in">
        <a href="#top" className="logo" aria-label="AutomateCo" onClick={() => setOpen(null)}><Logo id="nav" /></a>
        <nav aria-label="Main">
          <div className="drop" onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
            <button type="button" aria-expanded={open === "services"} aria-controls="menu-services" onClick={() => { clearTimeout(timer.current); setOpen(open === "services" ? null : "services"); }}>
              Services<svg viewBox="0 0 12 8" width="11" height="8" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m1 1 5 5 5-5" /></svg>
            </button>
            <div className={`menu${open === "services" ? " is-open" : ""}`} id="menu-services"><div>{services}</div></div>
          </div>
          {LINKS.map(([href, l]) => <a key={href} className="nav-link" href={href}>{l}</a>)}
        </nav>
        <div className="nav-end">
          <ThemeToggle />
          <Cta className="btn btn-sm" onClick={() => setOpen(null)}>Try it free</Cta>
          <button type="button" className="burger" aria-expanded={open === "all"} aria-controls="menu-all" aria-label="Menu" onClick={() => setOpen(open === "all" ? null : "all")}><i /><i /></button>
        </div>
      </div>
      <div className={`menu menu-all${open === "all" ? " is-open" : ""}`} id="menu-all">
        <div className="wrap">
          {services}
          {LINKS.map(([href, l]) => <a key={href} className="menu-link" href={href} onClick={() => setOpen(null)}>{l}</a>)}
        </div>
      </div>
    </header>
  );
}
