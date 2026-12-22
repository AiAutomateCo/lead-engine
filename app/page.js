import "./site.css";
import BackToTop from "./components/BackToTop";
import Book from "./components/Book";
import Calculator from "./components/Calculator";
import Cta from "./components/Cta";
import Depth from "./components/Depth";
import How from "./components/How";
import Logo from "./components/Logo";
import Nav from "./components/Nav";
import RingLink from "./components/RingLink";
import Run from "./components/Run";
import Services from "./components/Services";
import SmoothScroll from "./components/SmoothScroll";
import SplitText from "./components/react-bits/SplitText";
import Stage from "./components/Stage";
import Week from "./components/Week";
import Wordmark from "./components/Wordmark";

const DEMO_NUMBER = "(708) 286-5133";
const DEMO_TEL = "tel:+17082865133";

// Runs before the page is drawn, so there's no flash of the wrong theme.
const THEME = `(()=>{let t;try{t=localStorage.getItem("theme")}catch{}document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"})()`;

const QUESTIONS = [
  ["Do I have to change my phone number?", "No. Your number stays the same. Calls you can't pick up forward to the receptionist."],
  ["Will callers know it's AI?", "It answers in your company's name. If someone asks, it says it's your AI assistant, and anyone who wants a person gets a callback from you."],
  ["What if it doesn't know the answer?", "It only uses your prices, your hours and your open slots. If it's unsure about something, it says you'll call back. You get a summary of every call."],
  ["What does it cost after the two weeks?", "Missed-call text-back is $250 a month. The AI receptionist is $450 a month and includes text-back. Add-ons start at $100. There's no contract, and you can cancel any time."],
  ["What does a website cost?", "It depends on what you need, so we'll quote it on your call."],
];

export default function Home() {
  return (
    <div className="site">
      <script dangerouslySetInnerHTML={{ __html: THEME }} />
      <noscript><style>{".hero h1{visibility:visible!important}"}</style></noscript>
      <a className="skip" href="#main">Skip to content</a>
      <SmoothScroll />
      <Stage />
      <Nav />
      <BackToTop />
      <Depth />

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-ring" data-anchor="hero" />
          <div className="wrap hero-in">
            <SplitText
              tag="h1" text={"You close at five.\nYour phone doesn't."} textAlign="left"
              trigger="load" effect="flip" splitType="words,chars" delay={26} duration={0.9}
            />
            <p>
              AutomateCo answers it for you. Our AI receptionist picks up when you can&apos;t, books the
              appointment, and texts you the details.
            </p>
            <div className="actions">
              <Cta>Start two free weeks</Cta>
              <RingLink className="btn btn-line" href={DEMO_TEL}>Hear it now: {DEMO_NUMBER}</RingLink>
            </div>
            <p className="terms">No contract. No card. Keep your number.</p>
          </div>
        </section>

        <Week />

        <div className="solid" data-solid>
          <section className="cost wrap" id="cost">
            <header className="head"><h2>What do missed calls cost you?</h2></header>
            <Calculator />
          </section>
          <Services />
          <How />
        </div>

        <section className="demo" id="demo" data-stage="call">
          <div className="demo-wave" data-anchor="wave" />
          <div className="wrap"><Run /></div>
        </section>

        <div className="solid solid-faq" data-solid>
          <section className="faq wrap" id="faq">
            <h2>Questions owners ask</h2>
            <div>
              {QUESTIONS.map(([q, a], i) => (
                <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </section>
        </div>

        <section className="end" id="book">
          <div className="wrap"><Book demoNumber={DEMO_NUMBER} demoTel={DEMO_TEL} /></div>
          <footer className="wrap">
            <Wordmark />
            <div className="foot">
              <span className="logo"><Logo id="foot" /></span>
              <a href={DEMO_TEL}>Demo line {DEMO_NUMBER}</a>
              <span>© {new Date().getFullYear()} AutomateCo, Chicago, IL</span>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
