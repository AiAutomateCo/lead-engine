import "./site.css";
import CallDemo from "./components/CallDemo";
import Calculator from "./components/Calculator";
import Logo from "./components/Logo";
import Nav from "./components/Nav";
import Pilot from "./components/Pilot";
import PilotLink from "./components/PilotLink";
import RingLink from "./components/RingLink";
import SitePreview from "./components/SitePreview";
import SmoothScroll from "./components/SmoothScroll";
import Stage from "./components/Stage";
import Week from "./components/Week";

const DEMO_NUMBER = "(708) 286-5133";
const DEMO_TEL = "tel:+17082865133";

const STEPS = [
  ["You miss a call", "You're with a customer, or it's ten at night. Your phone forwards the call."],
  ["The receptionist answers", "It picks up in your company's name and asks what they need, where and when. It works from your prices and your open slots."],
  ["You get a text", "The appointment is booked, and the details are on your phone."],
];

const QUESTIONS = [
  ["Do I have to change my number?", "No. We set it up on the number you already have."],
  ["Does it answer every call?", "Only the ones you can't get to: nights, weekends and busy times."],
  ["What does it cost?", "Nothing for the first two weeks, with no contract and no card. After that it's $450 a month if you keep it."],
  ["What if I don't keep it?", "We turn it off. There's no contract to get out of."],
];

export default function Home() {
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <SmoothScroll />
      <Stage />
      <Nav />

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-ring" data-anchor="hero" />
          <div className="wrap hero-in">
            <h1><span>You close at five.</span> <span>Your phone doesn&apos;t.</span></h1>
            <p>
              AutomateCo is an AI receptionist for businesses that run on phone calls. It answers when
              you can&apos;t, books the appointment, and texts you the details. We build websites too.
            </p>
            <div className="actions">
              <PilotLink>Start free pilot</PilotLink>
              <RingLink className="btn btn-line" href={DEMO_TEL}>Call the demo: {DEMO_NUMBER}</RingLink>
            </div>
          </div>
        </section>

        <Week />

        <section className="call" id="call">
          <div className="call-wave" data-anchor="wave" />
          <div className="wrap"><CallDemo /></div>
        </section>

        <div className="day" id="day">
          <section className="how wrap" id="how">
            <h2>It works on the number you already have.</h2>
            <ol>
              {STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ol>
          </section>

          <section className="cost wrap" id="cost">
            <h2>What do missed calls cost you?</h2>
            <Calculator />
          </section>

          <section className="wrap" id="websites"><SitePreview /></section>

          <section className="pilot wrap" id="pilot">
            <Pilot demoNumber={DEMO_NUMBER} demoTel={DEMO_TEL} />
          </section>

          <section className="questions wrap" id="questions">
            <h2>Questions</h2>
            <div>
              {QUESTIONS.map(([q, a]) => (
                <details key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </section>
        </div>

        <section className="close">
          <div className="close-ring" data-anchor="close" />
          <div className="wrap close-in">
            <h2>Let it ring.</h2>
            <div className="actions">
              <PilotLink>Start free pilot</PilotLink>
              <RingLink className="btn btn-line" href={DEMO_TEL}>Call the demo: {DEMO_NUMBER}</RingLink>
            </div>
          </div>
          <footer className="wrap">
            <span className="logo"><Logo />AutomateCo</span>
            <span>© {new Date().getFullYear()} AutomateCo, Chicago, IL</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
