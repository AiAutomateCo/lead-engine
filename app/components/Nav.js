"use client";

import { useEffect, useState } from "react";
import Logo from "./Logo";
import PilotLink from "./PilotLink";

export default function Nav() {
  const [day, setDay] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    // switch colours when the silver half of the page is under the bar
    const io = new IntersectionObserver(([e]) => setDay(e.isIntersecting), { rootMargin: "-36px 0px -95% 0px" });
    io.observe(document.getElementById("day"));
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);
  return (
    <header className={`nav${day ? " is-day" : scrolled ? " is-scrolled" : ""}`}>
      <div className="wrap nav-in">
        <a href="#top" className="logo"><Logo />AutomateCo</a>
        <nav aria-label="Main">
          <a href="#call">See a call</a>
          <a href="#how">How it works</a>
          <a href="#cost">Cost</a>
          <a href="#websites">Websites</a>
          <a href="#questions">Questions</a>
        </nav>
        <PilotLink className="btn btn-sm">Start free pilot</PilotLink>
      </div>
    </header>
  );
}
