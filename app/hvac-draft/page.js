import { notFound } from "next/navigation";
import "../site.css";
import "../black.css";
import "./hvac-draft.css";
import LeadForm from "../LeadForm";
import Calculator from "../components/Calculator";
import Cta from "../components/Cta";
import Footer from "../components/Footer";
import Logo from "../components/Logo";
import CREDIT from "../components/credit";
import { DEMO_NUMBER, DEMO_TEL } from "../components/demo-line";
import Burner from "./Burner";
import HeroScene from "./HeroScene";
import PhoneBar from "./PhoneBar";

// A draft of the HVAC ad page: the website's theme, with its own picture (a cold night and a furnace burner).
// It shows on preview links and locally, and is a 404 on the live site.
export const viewport = { themeColor: "#000000" };
export const metadata = { title: "AutomateCo | AI receptionist for Chicago HVAC shops (draft)", robots: { index: false, follow: false } };

// Runs before the page is drawn: the hero starts at the ringing phone if it can play, and is the finished picture if it can't.
const PLAY = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&window.WebGLRenderingContext)document.documentElement.dataset.hero="play"`;

// The example call. The names are made up and the number uses the reserved 555-01xx range.
const AI = "AutomateCo", CALLER = "Caller";
const CALL = [
  ["9:42 PM", null, [[null, "Your phone rings. You're still on a job."]]],
  ["9:42 PM", "It picks up", [
    [AI, "Thanks for calling Maple Heating. We're closed, but I can get you booked. What's going on?"],
    [CALLER, "The furnace quit and the house is freezing."],
  ]],
  ["9:43 PM", "It checks for gas", [
    [AI, "Sorry to hear that. Do you smell any gas?"],
    [CALLER, "No, it just stopped."],
  ]],
  ["9:44 PM", "It books the job", [
    [AI, "Okay. The first opening is 7:30 tomorrow morning. Want it?"],
    [CALLER, "Yes please. It's Nina Cole."],
    [AI, "You're booked for 7:30, Nina. If you smell gas before then, leave the house and call 911."],
  ]],
];
const TEXT = "Nina Cole, tomorrow, 7:30 AM. Furnace out, house is cold. No gas smell. ";

const STEPS = [
  ["15 minutes", "We set it up together", "It goes on the number you already have, with your prices, your hours and your open slots."],
  ["14 days", "It takes real calls, free", "It only picks up when you can't. You get a summary of every call, so you can judge it on your own customers."],
  ["After that", "You decide", "Leave it on and pay by the month, starting at $250. Cancel any time. Switch it off and you owe nothing."],
];

const PRICES = [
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
      <script dangerouslySetInnerHTML={{ __html: PLAY }} />
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <div className="wrap nav-in">
          <span className="logo"><Logo id="nav" /></span>
          <Cta className="btn btn-sm">Try it free</Cta>
        </div>
      </header>

      <main id="main">
        <section className="night" id="top">
          <div className="sky" aria-hidden="true"><i /><i /></div>
          <div className="wrap night-in">
            <div className="night-words">
              <p className="for">For Chicago HVAC shops</p>
              <h1>
                <span><b>It&apos;s 9pm.</b> <b>The heat&apos;s out.</b></span>{" "}
                <span><b>Who&apos;s answering</b> <b>your phone?</b></span>
              </h1>
              <p>Our AI receptionist picks up when you can&apos;t, books the job on your schedule, and texts you the details.</p>
              <div className="actions">
                <Cta>Start two free weeks</Cta>
                <a className="btn btn-line" href={DEMO_TEL}>Hear it now: {DEMO_NUMBER}</a>
              </div>
              <p className="terms">No contract. No card. Keep your number.</p>
            </div>
            <HeroScene />
          </div>
        </section>

        <div className="solid">
          <section className="log-call wrap" id="call">
            <header>
              <h2>Here&apos;s that call, start to finish</h2>
              <p className="tag">Example call</p>
            </header>
            <div>
              <ol className="line">
                {CALL.map(([time, title, words], i) => (
                  <li key={i}>
                    <time>{time}</time>
                    <div>
                      {title && <h3>{title}</h3>}
                      {words.map(([who, text]) => (who
                        ? <p key={text} className={who === AI ? "said ai" : "said"}><b>{who}</b><span>{text}</span></p>
                        : <p key={text} className="rings">{text}</p>
                      ))}
                    </div>
                  </li>
                ))}
                <li className="you-get">
                  <time>9:44 PM</time>
                  <div><h3>You get a text</h3><p className="owner-text">{TEXT}<span>(312) 555-0147</span></p></div>
                </li>
              </ol>
              <a className="btn btn-line" href={DEMO_TEL}>Call it yourself: {DEMO_NUMBER}</a>
            </div>
          </section>

          <section className="cost wrap" id="cost">
            <header className="head"><h2>What do missed calls cost you?</h2></header>
            <Calculator start={450} unit="job" />
          </section>

          <section className="wrap" id="how">
            <header className="head"><h2>One short call, then two free weeks</h2></header>
            <ol className="three">
              {STEPS.map(([when, title, text]) => <li key={title}><p className="when">{when}</p><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
            <ul className="price-list">
              {PRICES.map(([name, price, text]) => (
                <li key={name}><h3>{name}</h3><p>{text}</p><p className="much"><b>{price}</b> a month</p></li>
              ))}
            </ul>
            <p className="more">Add-ons from $100: Google review requests, past-customer campaigns, website chat.</p>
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

        <section className="signup" id="book">
          <div className="wrap book">
            <h2 className="book-offer">Two weeks free. <span>Then you decide.</span></h2>
            <ul className="points">{POINTS.map((p) => <li key={p}>{p}</li>)}</ul>
            <div className="book-panel"><LeadForm short /></div>
          </div>
          <Burner />
        </section>
        <Footer credit={CREDIT} />
      </main>
      <PhoneBar />
    </div>
  );
}
