"use client";

import { useRef } from "react";
import SpotlightCard from "./react-bits/SpotlightCard";
import SitePreview from "./SitePreview";
import { setBusiness, useBusiness } from "./business";
import { gsap, MOTION, useGSAP } from "./gsap";
import Cta from "./Cta";
import { SERVICES, STACKED } from "./services-data";
import { useTheme } from "./theme";

const NIGHT = [
  ["9:42 PM", "New caller", "Booked, tomorrow 7:30 AM"],
  ["11:08 PM", "Asked for a person", "Callback noted for you"],
  ["5:51 AM", "New caller", "Booked, Thursday 2:00 PM"],
];

function NightLog() {
  return (
    <div className="log">
      <p className="art-note">One night, as an example</p>
      <ol>
        {NIGHT.map(([time, who, what]) => (
          <li key={time} data-beat><time>{time}</time><span>{who}<b>{what}</b></span></li>
        ))}
      </ol>
    </div>
  );
}

function TextBack() {
  const { biz } = useBusiness();
  return (
    <div className="thread">
      <p className="art-note">On your customer&apos;s phone</p>
      <p className="missed" data-beat>Missed call, 2:14 PM</p>
      <p className="msg out" data-beat>Sorry we missed your call. This is {biz}. What can we help you with?</p>
      <p className="msg in" data-beat>Do you have anything open this week?</p>
    </div>
  );
}

const ADDONS = [
  ["Google review requests", "Thanks for coming in today. Would you leave us a quick review?"],
  ["Past-customer campaigns", "It's been a while since your last visit. Want to get back on the schedule?"],
  ["Website chat", "Hi there. Would you like to book a time?"],
];

function AddOns() {
  return (
    <ul className="slots">
      {ADDONS.map(([t, m]) => <li key={t} data-beat><h4>{t}</h4><p className="msg out">{m}</p></li>)}
    </ul>
  );
}

const ART = { receptionist: NightLog, textback: TextBack, website: SitePreview, addons: AddOns };

// Service plates. On larger screens each one slides over the last like a deck of metal sheets.
export default function Services({ look }) {
  const root = useRef(null);
  const theme = useTheme();
  const { name, type } = useBusiness();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    const plates = gsap.utils.toArray(".plates > li");
    mm.add(`${STACKED} and ${MOTION}`, () => {
      plates.slice(0, -1).forEach((li, i) => {
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: plates[i + 1], start: "top 92%", end: "top 120px", scrub: true },
        })
          .to(li.firstElementChild, { scale: 0.93, y: -10 }, 0)
          .to(li.querySelector(".plate-shade"), { opacity: 0.55 }, 0);
      });
    });
    mm.add(MOTION, () => {
      // each example plays through once, in the order it would really happen
      plates.forEach((li) => {
        const beats = li.querySelectorAll("[data-beat]");
        if (!beats.length) return;
        gsap.from(beats, {
          opacity: 0, rotationX: -70, y: 14, transformPerspective: 700, transformOrigin: "50% 0%",
          duration: 0.7, stagger: 0.38, ease: "power3.out",
          scrollTrigger: { trigger: li, start: "top 62%", once: true },
        });
      });
    });
  }, { scope: root });

  return (
    <section className="services wrap" id="services" ref={root}>
      <header className="head">
        <h2>Services and prices</h2>
        <p>Automation starts with two free weeks. No contract, no card. Websites are quoted on a call.</p>
      </header>
      <ol className="plates">
        {SERVICES.map(({ id, name: title, price, per, text, note, cta }) => {
          const Art = ART[id];
          return (
          <li key={id} id={id}>
            <SpotlightCard
              className="plate" data-tilt="" theme={theme} proximity={0} spotlightSize={420}
              spotlightColor={theme === "light" ? "#3f86f5" : look === "purple" ? "#c29bff" : "#8fc4ff"} intensity={0.24} borderGlow={1}
              style={{ "--spotlight-card-surface": null, "--spotlight-card-border": null, "--spotlight-card-shadow": null }}
            >
              <div className="plate-copy" data-depth="-14">
                <h3>{title}</h3>
                <p className="price"><b>{price}</b> {per}</p>
                <p>{text}</p>
                {note && <p className="note">{note}</p>}
                {id === "website" && (
                  <label className="field">
                    Your business name
                    <input value={name} onChange={(e) => setBusiness({ name: e.target.value })} placeholder={type.name} maxLength={40} autoComplete="organization" />
                  </label>
                )}
                <Cta interest={id === "website" ? "website" : "automation"}>{cta}</Cta>
              </div>
              <div className="plate-art"><div data-depth="22"><Art /></div></div>
              <span className="plate-shade" aria-hidden="true" />
            </SpotlightCard>
          </li>
          );
        })}
      </ol>
    </section>
  );
}
