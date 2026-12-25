import { notFound } from "next/navigation";
import "../site.css";
import "../black.css";
import "./hvac-draft.css";
import LeadForm from "../LeadForm";
import Calculator from "../components/Calculator";
import Cta from "../components/Cta";
import Depth from "../components/Depth";
import Footer from "../components/Footer";
import How from "../components/How";
import Nav from "../components/Nav";
import RingLink from "../components/RingLink";
import Run from "../components/Run";
import SmoothScroll from "../components/SmoothScroll";
import Stage from "../components/Stage";
import CREDIT from "../components/credit";
import { DEMO_NUMBER, DEMO_TEL } from "../components/demo-line";
import SpotlightCard from "../components/react-bits/SpotlightCard";
import PhoneBar from "./PhoneBar";
import { NO_HEAT } from "./call";

// A draft of the HVAC ad page in the home page's look. It shows on preview links and locally, and is a 404 on the live site.
export const viewport = { themeColor: "#000000" };
export const metadata = { title: "AutomateCo | AI receptionist for Chicago HVAC shops (draft)", robots: { index: false, follow: false } };

const PLANS = [
  ["AI receptionist", "$450", "Answers after hours and when you're busy, books the job, and texts you the details. Includes text-back."],
  ["Missed-call text-back", "$250", "Every missed call gets a text within seconds, from your own number."],
];

const FAQ = [
  ["Do I have to change my phone number?", "No. Your number stays the same. Calls you can't pick up forward to the receptionist."],
  ["Will customers know it's AI?", "It answers in your company's name, warm and calm. If someone asks, it says it's your AI assistant, and anyone who wants a person gets a callback from you."],
  ["What if it says something wrong?", "It only uses your prices, your hours and your open slots. Anything it's unsure about, it says you'll call back. You get a summary of every call."],
  ["What about emergencies like a gas leak?", "It tells the caller to leave the house and call 911 or the gas company. It doesn't try to handle it."],
  ["What does it cost after the two weeks?", "Text-back starts at $250 a month; the full AI receptionist is $450. No contract, cancel any time."],
];

const POINTS = [
  "We set it up on your number in one 15-minute call",
  "It only answers when you can't",
  "No contract, no card to start",
  "Keep it after 2 weeks only if it books you jobs",
];

export default function HvacDraft() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <div className="site look-black hvac-ad">
      <a className="skip" href="#main">Skip to content</a>
      <SmoothScroll />
      <Stage look="black" later />
      <Nav bare />
      <Depth />

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-ring" data-anchor="hero" />
          <div className="wrap hero-in">
            <p className="hero-for">For Chicago HVAC shops</p>
            {/* plain text with a CSS flip, so it shows before any script has loaded */}
            <h1>
              <span><b>It&apos;s 9pm.</b> <b>The heat&apos;s out.</b></span>{" "}
              <span><b>Who&apos;s answering</b> <b>your phone?</b></span>
            </h1>
            <p>
              Our AI receptionist picks up when you can&apos;t, books the job on your schedule, and texts you the details.
            </p>
            <div className="actions">
              <Cta>Start two free weeks</Cta>
              <RingLink className="btn btn-line" href={DEMO_TEL}>Hear it now: {DEMO_NUMBER}</RingLink>
            </div>
            <p className="terms">No contract. No card. Keep your number.</p>
          </div>
        </section>

        <section className="demo" id="demo" data-stage="call">
          <div className="demo-wave" data-anchor="wave" />
          <div className="wrap">
            <Run call={NO_HEAT} title="Watch it take a no-heat call" ringing="Your phone rings. You're still on a job." />
          </div>
        </section>

        <div className="solid" data-solid>
          <section className="cost wrap" id="cost">
            <header className="head"><h2>What do missed calls cost you?</h2></header>
            <Calculator start={450} unit="job" />
          </section>
          <How />
          <section className="wrap" id="prices">
            <header className="head"><h2>Pick what fits your shop</h2></header>
            <ul className="plans">
              {PLANS.map(([name, price, text]) => (
                <li key={name}>
                  <SpotlightCard
                    className="plate" data-tilt="" theme="dark" proximity={0} spotlightSize={420} spotlightColor="#8fc4ff" intensity={0.24} borderGlow={1}
                    style={{ "--spotlight-card-surface": null, "--spotlight-card-border": null, "--spotlight-card-shadow": null }}
                  >
                    <div className="plate-copy" data-depth="-14">
                      <h3>{name}</h3>
                      <p className="price"><b>{price}</b> a month</p>
                      <p>{text}</p>
                    </div>
                  </SpotlightCard>
                </li>
              ))}
            </ul>
            <p className="plans-more">Add-ons from $100: Google review requests, past-customer campaigns, website chat.</p>
          </section>
          <section className="faq wrap" id="faq">
            <h2>Questions owners ask</h2>
            <div>
              {FAQ.map(([q, a], i) => (
                <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </section>
        </div>

        <section className="end" id="book">
          <div className="wrap">
            <div className="book">
              <h2 className="book-offer">Two weeks free. <span>Then you decide.</span></h2>
              <div className="book-copy">
                <ul className="points">{POINTS.map((p) => <li key={p}>{p}</li>)}</ul>
                <div className="book-ring" data-anchor="close" />
              </div>
              <div className="book-panel" data-rise=""><LeadForm short /></div>
            </div>
          </div>
          <Footer credit={CREDIT} />
        </section>
      </main>
      <PhoneBar />
    </div>
  );
}
