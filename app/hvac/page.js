import localFont from "next/font/local";
import "./hvac.css";
import LeadForm from "./LeadForm";
import Calculator from "./Calculator";
import SkylineCredit from "../components/SkylineCredit";
import StickyCta from "./StickyCta";

const title = "AutomateCo | AI receptionist for HVAC companies";
const description =
  "An AI receptionist that answers your calls after hours and when your team is busy, and books the job. Two weeks free for Chicago HVAC shops.";

export const metadata = { title, description, alternates: { canonical: "/hvac" }, openGraph: { title, description }, twitter: { title, description } };

const display = localFont({ src: "../fonts/display.woff2", variable: "--font-display", weight: "200 900" });

const DEMO = "(708) 286-5133";
const DEMO_TEL = "+17082865133";

const FAQ = [
  ["Do I have to change my phone number?", "No. Your number stays the same. Calls you can't pick up forward to the receptionist."],
  ["Will customers know it's AI?", "It answers in your company's name, warm and calm. If someone asks, it says it's your AI assistant, and anyone who wants a person gets a callback from you."],
  ["What if it says something wrong?", "It only uses your prices, your hours and your open slots. Anything it's unsure about, it says you'll call back. You get a summary of every call."],
  ["What about emergencies like a gas leak?", "It tells the caller to leave the house and call 911 or the gas company. It doesn't try to handle it."],
  ["What does it cost after the two weeks?", "Missed-call text-back is $250 a month. The full AI receptionist is $450. No contract, cancel any time."],
];

const NIGHT = [
  ["9:42 PM", "No heat", "Booked, tomorrow 7:30 AM"],
  ["11:08 PM", "Asked for a person", "Callback noted for you"],
  ["5:51 AM", "Furnace making noise", "Booked, Thursday 2:00 PM"],
];

const Phone = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
    <path d="M6.6 3.5 9 3l1.6 4-1.9 1.4a11 11 0 0 0 6.9 6.9L17 13.4l4 1.6-.5 2.4a2 2 0 0 1-2 1.6A16 16 0 0 1 5 5.5a2 2 0 0 1 1.6-2Z" />
  </svg>
);

// Landing page for HVAC ads. Styled to match the home page (see marketing/brand.md and app/hvac/hvac.css).
export default function Hvac() {
  return (
    <main className={`hv ${display.variable}`}>
      <header className="hv-top">
        <div className="hv-wrap hv-top-in">
          <a href="#top" className="hv-logo" aria-label="AutomateCo, back to top">
            <img className="hv-logo-full" src="/brand/logo-silver.svg" alt="" width="573" height="104" />
            <img className="hv-logo-mark" src="/brand/mark-silver.svg" alt="" width="104" height="104" />
          </a>
          <a className="btn btn-small" href="#pilot">Try it free</a>
        </div>
      </header>

      <section className="hv-hero" id="top">
        <img className="hv-ring" src="/turbine.webp" alt="" width="960" height="960" />
        <div className="hv-wrap">
          <p className="hv-kicker">For Chicago HVAC shops</p>
          <h1>It&apos;s 9pm. The heat&apos;s out. Who&apos;s answering your phone?</h1>
          <p className="hv-lede">
            Our AI receptionist picks up when you can&apos;t, books the job on your schedule, and texts you the details.
          </p>
          <div className="hv-row hv-stack">
            <a className="btn" href="#pilot">Start two free weeks</a>
            <a className="btn btn-dark" href={`tel:${DEMO_TEL}`}>Hear it now: {DEMO}</a>
          </div>
          <p className="hv-small">No contract. No card. Keep your number.</p>
        </div>
      </section>

      <section className="hv-band">
        <div className="hv-wrap">
          <h2>Every missed call is a job for <span className="silver-text">the shop down the street.</span></h2>
          <p className="hv-sub">Move the sliders to your numbers.</p>
          <Calculator />
        </div>
      </section>

      <section className="hv-band">
        <div className="hv-wrap">
          <h2>How it works</h2>
          <ol className="hv-steps">
            <li className="panel"><b>A call goes unanswered</b><span>You&apos;re on a roof, under a furnace, or it&apos;s after hours. The call forwards on its own.</span></li>
            <li className="panel"><b>The receptionist picks up</b><span>It answers in your company&apos;s name and asks what&apos;s wrong, where, and when works.</span></li>
            <li className="panel"><b>The job gets booked</b><span>It offers your open slots, books the job, and texts you a one-line summary.</span></li>
          </ol>
        </div>
      </section>

      <section className="hv-band">
        <div className="hv-wrap">
          <div className="card hv-demo">
            <div>
              <h2>Don&apos;t take our word for it.</h2>
              <p className="hv-sub">Call the demo line and pretend your heat&apos;s out. It takes a minute.</p>
            </div>
            <a className="btn btn-silver hv-demo-num" href={`tel:${DEMO_TEL}`}><Phone /> {DEMO}</a>
          </div>
        </div>
      </section>

      <section className="hv-band">
        <div className="hv-wrap">
          <div className="hv-head">
            <h2>What we run for you</h2>
            <p className="hv-sub">Every plan starts with two free weeks. No contract, no card.</p>
          </div>
          <div className="card hv-feature">
            <div className="hv-feature-copy">
              <h3>AI receptionist</h3>
              <p className="hv-price">$450 <span>a month</span></p>
              <p>It answers after hours and whenever you&apos;re busy. It picks up in your company&apos;s name, works from your prices and open slots, books the job, and texts you the details.</p>
              <p className="hv-soft">Includes missed-call text-back.</p>
              <a className="btn" href="#pilot">Try it free for two weeks</a>
            </div>
            <div className="hv-night">
              <p className="hv-soft">One night, as an example</p>
              {NIGHT.map(([t, who, what]) => (
                <div className="hv-night-row" key={t}>
                  <span className="hv-time">{t}</span>
                  <span><span className="hv-soft">{who}</span><b>{what}</b></span>
                </div>
              ))}
            </div>
          </div>
          <div className="hv-plans">
            <div className="panel">
              <h3>Missed-call text-back</h3>
              <p className="hv-price">$250 <span>a month</span></p>
              <p className="hv-soft">Every missed call gets a text within seconds, from your own number. You pick up the conversation when you&apos;re free.</p>
            </div>
            <div className="panel">
              <h3>Add-ons</h3>
              <p className="hv-price">From $100</p>
              <p className="hv-soft">Google review requests, past-customer tune-up campaigns ($100 per booked job), and website chat.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="hv-band" id="pilot">
        <div className="hv-wrap hv-form-in">
          <div>
            <h2>Start your two free weeks</h2>
            <ul className="hv-checks">
              <li>We set it up on your number in one 15-minute call</li>
              <li>It only answers when you can&apos;t</li>
              <li>No contract, no card to start</li>
              <li>Keep it after two weeks only if it books you jobs</li>
            </ul>
          </div>
          <LeadForm />
        </div>
      </section>

      <section className="hv-band">
        <div className="hv-wrap hv-faq">
          <h2>Questions owners ask</h2>
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="hv-foot">
        <div className="hv-wrap">
          <img className="hv-big" src="/brand/big-lettering-silver.svg" alt="" />
          <div className="hv-foot-row">
            <img className="hv-foot-logo" src="/brand/logo-silver.svg" alt="AutomateCo" width="573" height="104" />
            <a href={`tel:${DEMO_TEL}`}>Demo line {DEMO}</a>
            <span>© {new Date().getFullYear()} AutomateCo, Chicago, IL</span>
          </div>
          <SkylineCredit />
        </div>
      </footer>

      <StickyCta />
    </main>
  );
}
