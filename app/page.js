import LeadForm from "./LeadForm";
import HeroCanvas from "./components/HeroCanvas";
import LiveCall from "./components/LiveCall";
import Calculator from "./components/Calculator";
import Reveal from "./components/Reveal";
import Spotlight from "./components/Spotlight";
import SmoothScroll from "./components/SmoothScroll";
import ScrollProgress from "./components/ScrollProgress";

const DEMO_NUMBER = "(708) 286-5133";
const DEMO_TEL = "+17082865133";

const FEATURES = [
  { k: "01", t: "Answers in your name", d: "Callers hear your company, not a call center. It sounds calm, friendly and local." },
  { k: "02", t: "Knows your prices", d: "Diagnostic fees, service area, what you do and don't fix. It quotes what you'd quote." },
  { k: "03", t: "Books open slots", d: "It offers real times from your schedule and locks the job in before the caller hangs up." },
  { k: "04", t: "Safety first", d: "Gas smell or CO alarm? It tells them to get out and call 911 before anything else." },
  { k: "05", t: "Texts you the job", d: "A clean summary hits your phone the second the call ends: who, where, what, when." },
  { k: "06", t: "Keeps your number", d: "Nothing to port, nothing to print. Calls you can't get to just forward over." },
];

const TICKER = ["Nights", "Weekends", "Busy season", "On a roof", "Under a house", "At dinner", "Holidays", "3 AM no-heat"];

const FAQ = [
  { q: "Will callers know it's AI?", a: "It introduces itself as your after-hours line and speaks naturally. If someone asks, it tells them the truth." },
  { q: "Does it answer every call?", a: "Only the ones you can't: nights, weekends, and when your team is busy. You decide when it picks up." },
  { q: "What if it's an emergency?", a: "Gas leaks and CO alarms get a safety script first: leave the house, call 911. Then you get an urgent text." },
  { q: "What happens after the pilot?", a: "If you keep it, it's $450/month. If not, we turn it off. No contract, no card to start." },
];

export default function Home() {
  return (
    <SmoothScroll>
      <div className="site">
        <ScrollProgress />
        <a className="x-skip" href="#main">Skip to content</a>

        <nav className="x-nav">
          <div className="x-wrap x-nav-in">
            <a href="#top" className="x-logo" aria-label="AutomateCo home">
              <span className="x-logo-mark" aria-hidden="true" />AutomateCo
            </a>
            <div className="x-nav-links">
              <a href="#how">How it works</a>
              <a href="#calc">Calculator</a>
              <a href="#faq">FAQ</a>
            </div>
            <a className="x-btn primary sm" href="#pilot">Free pilot</a>
          </div>
        </nav>

        <header className="x-hero" id="top">
          <HeroCanvas />
          <div className="x-wrap x-hero-in">
            <Reveal className="x-pill" delay={0.05}>
              <span className="x-pulse" /> Now taking 5 Chicago HVAC shops for the free pilot
            </Reveal>
            <Reveal as="h1" delay={0.12}>
              Never miss a <span className="x-grad x-nowrap">no‑heat call</span> again.
            </Reveal>
            <Reveal as="p" className="x-lede" delay={0.2}>
              An AI receptionist that answers when you can&apos;t, books the job into your schedule,
              and texts you the details. Nights, weekends, and every busy Monday in January.
            </Reveal>
            <Reveal className="x-cta" delay={0.28}>
              <a className="x-btn primary lg" href="#pilot">Start my free pilot <span aria-hidden="true">→</span></a>
              <a className="x-btn ghost lg" href={`tel:${DEMO_TEL}`}>
                <span className="x-ring" aria-hidden="true" /> Hear it live: {DEMO_NUMBER}
              </a>
            </Reveal>
            <Reveal className="x-meta" delay={0.36}>
              <span>No contract</span><span>No card to start</span><span>Keep your number</span>
            </Reveal>
          </div>
          <div className="x-scrollhint" aria-hidden="true"><i /></div>
        </header>

        <div className="x-ticker" aria-label="When it answers">
          <div className="x-ticker-track">
            {[...TICKER, ...TICKER].map((t, i) => (
              <span key={i} aria-hidden={i >= TICKER.length}>{t}<i>✦</i></span>
            ))}
          </div>
        </div>

        <main id="main">
          <section className="x-sec" id="demo">
            <div className="x-wrap x-split">
              <div>
                <Reveal as="span" className="x-eyebrow">See it work</Reveal>
                <Reveal as="h2" delay={0.05}>10:47 PM. Furnace is out.<br /><span className="x-dim">You&apos;re asleep. The job still gets booked.</span></Reveal>
                <Reveal as="p" className="x-body" delay={0.1}>
                  Every unanswered call is a homeowner dialing the next shop on Google. The receptionist
                  picks up on the first ring, figures out what&apos;s wrong, checks for danger, offers a real
                  time slot, and books it. You wake up to a text, not a voicemail.
                </Reveal>
                <Reveal delay={0.15}>
                  <a className="x-link" href={`tel:${DEMO_TEL}`}>Call {DEMO_NUMBER} and pretend your heat&apos;s out →</a>
                </Reveal>
              </div>
              <Reveal delay={0.1}><LiveCall /></Reveal>
            </div>
          </section>

          <section className="x-sec" id="how">
            <div className="x-wrap">
              <Reveal as="span" className="x-eyebrow">How it works</Reveal>
              <Reveal as="h2" delay={0.05}>Three steps. Zero missed jobs.</Reveal>
              <ol className="x-steps">
                {[
                  ["A call goes unanswered", "You're on a job, or it's 10pm. Your phone forwards the call. Nothing changes for the caller."],
                  ["The receptionist picks up", "It answers in your company's name and asks what's wrong, where and when, using your prices and open slots."],
                  ["The job gets booked", "You get a text summary on your phone. Gas leak or CO alarm? It tells them to leave and call 911."],
                ].map(([t, d], i) => (
                  <Reveal as="li" key={t} delay={0.08 * i}>
                    <span className="x-step-n">0{i + 1}</span>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </Reveal>
                ))}
              </ol>
            </div>
          </section>

          <section className="x-sec">
            <div className="x-wrap">
              <Reveal as="span" className="x-eyebrow">What it does</Reveal>
              <Reveal as="h2" delay={0.05}>Built for HVAC. <span className="x-dim">Not a generic chatbot.</span></Reveal>
              <Spotlight className="x-cards">
                {FEATURES.map((f, i) => (
                  <Reveal key={f.k} delay={0.05 * (i % 3)} className="x-card" data-spot>
                    <span className="x-mono x-card-k">{f.k}</span>
                    <h3>{f.t}</h3>
                    <p>{f.d}</p>
                  </Reveal>
                ))}
              </Spotlight>
            </div>
          </section>

          <section className="x-sec" id="calc">
            <div className="x-wrap">
              <Reveal as="span" className="x-eyebrow">Run your numbers</Reveal>
              <Reveal as="h2" delay={0.05}>What are missed calls costing you?</Reveal>
              <Reveal delay={0.1}><Spotlight><Calculator /></Spotlight></Reveal>
            </div>
          </section>

          <section className="x-sec x-pilot" id="pilot">
            <div className="x-wrap x-split">
              <div>
                <Reveal as="span" className="x-eyebrow">The free 2-week pilot</Reveal>
                <Reveal as="h2" delay={0.05}>Try it on real calls. <span className="x-grad">Pay nothing.</span></Reveal>
                <ul className="x-checks">
                  {[
                    "We set it up on your number. You keep your number.",
                    "It only answers when you can't: nights, weekends, busy times.",
                    "No contract, no card to start.",
                    "After 2 weeks: $450/month if you keep it, or turn it off.",
                  ].map((t, i) => (
                    <Reveal as="li" key={t} delay={0.06 * i}>{t}</Reveal>
                  ))}
                </ul>
                <Reveal as="p" className="x-body" delay={0.2}>
                  Want to hear it first? Call <a href={`tel:${DEMO_TEL}`}>{DEMO_NUMBER}</a> and pretend your heat&apos;s out.
                </Reveal>
              </div>
              <Reveal delay={0.1} className="x-formwrap"><LeadForm /></Reveal>
            </div>
          </section>

          <section className="x-sec" id="faq">
            <div className="x-wrap x-faq">
              <Reveal as="h2">Questions owners ask</Reveal>
              <div>
                {FAQ.map((f, i) => (
                  <Reveal key={f.q} delay={0.05 * i}>
                    <details>
                      <summary>{f.q}<span aria-hidden="true" /></summary>
                      <p>{f.a}</p>
                    </details>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          <section className="x-final">
            <div className="x-wrap">
              <Reveal as="h2">The next no-heat call is coming tonight.</Reveal>
              <Reveal delay={0.1} className="x-cta center">
                <a className="x-btn primary lg" href="#pilot">Start my free pilot <span aria-hidden="true">→</span></a>
              </Reveal>
            </div>
          </section>
        </main>

        <footer className="x-foot">
          <div className="x-wrap x-foot-in">
            <span className="x-logo"><span className="x-logo-mark" aria-hidden="true" />AutomateCo</span>
            <span>© {new Date().getFullYear()} AutomateCo · Chicago, IL</span>
            <a href={`tel:${DEMO_TEL}`}>{DEMO_NUMBER}</a>
          </div>
        </footer>
      </div>
    </SmoothScroll>
  );
}
