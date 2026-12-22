import { Archivo, Inter } from "next/font/google";
import "./hvac.css";
import LeadForm from "./LeadForm";
import Calculator from "./Calculator";

const display = Archivo({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

const title = "AutomateCo | AI receptionist for HVAC companies";
const description =
  "An AI receptionist that answers your calls after hours and when your team is busy, and books the job. Free 2-week pilot for Chicago HVAC shops.";

export const metadata = { title, description, alternates: { canonical: "/hvac" }, openGraph: { title, description }, twitter: { title, description } };

const DEMO = "(708) 286-5133";
const DEMO_TEL = "+17082865133";

const FAQ = [
  ["Do I have to change my phone number?", "No. Your number stays the same. Calls you can't pick up forward to the receptionist."],
  ["Will customers know it's AI?", "It answers in your company's name, warm and calm. If someone asks, it says it's your AI assistant, and anyone who wants a person gets a callback from you."],
  ["What if it says something wrong?", "It only uses your prices, your hours and your open slots. Anything it's unsure about, it says you'll call back. You get a summary of every call."],
  ["What about emergencies like a gas leak?", "It tells the caller to leave the house and call 911 or the gas company. It doesn't try to handle it."],
  ["What does it cost after the pilot?", "Text-back starts at $250 a month; the full AI receptionist is $450. No contract, cancel any time."],
];

// Landing page for HVAC ads. The main site is app/page.js.
export default function Hvac() {
  return (
    <main className={`hvac ${display.variable} ${body.variable}`}>
      <header className="top">
        <div className="wrap top-in">
          <span className="logo">AutomateCo</span>
          <a className="top-cta" href="#pilot">Free pilot</a>
        </div>
      </header>

      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <p className="kicker">For Chicago HVAC shops</p>
            <h1>It&apos;s 9pm. The heat&apos;s out. Who&apos;s answering your phone?</h1>
            <p className="lede">
              Our AI receptionist picks up when you can&apos;t, books the job on your schedule, and texts you the details.
              Try it free for 2 weeks.
            </p>
            <div className="hero-ctas">
              <a className="btn primary" href="#pilot">Start my free pilot</a>
              <a className="btn outline" href={`tel:${DEMO_TEL}`}>Hear it: {DEMO}</a>
            </div>
            <p className="fine">No contract · No card · Keep your number</p>
          </div>

          <div className="phone" aria-label="Example call handled by the AI receptionist">
            <div className="phone-top">
              <span className="dot" /> Incoming call · 9:14 PM
            </div>
            <div className="chat">
              <p className="msg them">Hi, my furnace just stopped and the house is freezing.</p>
              <p className="msg ai">Sorry to hear that. We can get a tech out tonight or first thing at 8am. What&apos;s the address?</p>
              <p className="msg them">42 Birch Lane. Tonight please.</p>
              <p className="msg ai">You&apos;re booked for tonight at 42 Birch Lane. You&apos;ll get a text confirmation now.</p>
            </div>
            <div className="booked">
              <b>Job booked</b>
              <span>No heat · Birch Lane · Tonight</span>
              <span className="sent">Summary texted to owner</span>
            </div>
          </div>
        </div>
      </section>

      <section className="strip">
        <div className="wrap strip-in">
          <span>Answers 24/7</span>
          <span>Books into your calendar</span>
          <span>Texts you every job</span>
          <span>Uses your prices and hours</span>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Every missed call is a job for the shop down the street.</h2>
          <p className="sub">Move the sliders to your numbers.</p>
          <Calculator />
        </div>
      </section>

      <section className="band alt">
        <div className="wrap">
          <h2>How it works</h2>
          <ol className="steps">
            <li><b>A call goes unanswered</b><span>You&apos;re on a roof, under a furnace, or it&apos;s after hours. The call forwards automatically.</span></li>
            <li><b>The receptionist picks up</b><span>It answers in your company&apos;s name and asks what&apos;s wrong, where, and when works.</span></li>
            <li><b>The job gets booked</b><span>It offers your open slots, books the job, and texts you a one-line summary.</span></li>
          </ol>
        </div>
      </section>

      <section className="band demo">
        <div className="wrap demo-in">
          <div>
            <h2>Don&apos;t take our word for it.</h2>
            <p className="sub">Call the demo line and pretend your heat&apos;s out. It takes a minute.</p>
          </div>
          <a className="demo-num" href={`tel:${DEMO_TEL}`}>{DEMO}</a>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Pick what fits your shop</h2>
          <p className="sub">Every plan starts with a free 2-week pilot.</p>
          <div className="plans">
            <div className="plan">
              <h3>Starter</h3>
              <div className="price">$250<small>/mo</small></div>
              <p>Every missed call gets a text back within seconds, from your number.</p>
            </div>
            <div className="plan pop">
              <span className="badge">Most shops</span>
              <h3>AI receptionist</h3>
              <div className="price">$450<small>/mo</small></div>
              <p>Answers after hours and overflow calls, books jobs, and includes text-back.</p>
            </div>
            <div className="plan">
              <h3>Add-ons</h3>
              <div className="price small">From $100</div>
              <p>Google review requests, past-customer tune-up campaigns ($100 per booked job), website chat.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="band alt" id="pilot">
        <div className="wrap form-in">
          <div>
            <h2>Start your free 2-week pilot</h2>
            <ul className="checks">
              <li>We set it up on your number in one 15-minute call</li>
              <li>It only answers when you can&apos;t</li>
              <li>No contract, no card to start</li>
              <li>Keep it after 2 weeks only if it books you jobs</li>
            </ul>
          </div>
          <LeadForm />
        </div>
      </section>

      <section className="band">
        <div className="wrap faq">
          <h2>Questions owners ask</h2>
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer>
        <div className="wrap foot-in">
          <span>© {new Date().getFullYear()} AutomateCo · Chicago, IL</span>
          <a href={`tel:${DEMO_TEL}`}>Demo line {DEMO}</a>
        </div>
      </footer>

      <a className="sticky" href="#pilot">Start my free pilot</a>
    </main>
  );
}
