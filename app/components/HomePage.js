import localFont from "next/font/local";
import Automations from "./Automations";
import BackToTop from "./BackToTop";
import Book from "./Book";
import Calculator from "./Calculator";
import Cta from "./Cta";
import Depth from "./Depth";
import How from "./How";
import Logo from "./Logo";
import Nav from "./Nav";
import Run from "./Run";
import Services from "./Services";
import SmoothScroll from "./SmoothScroll";
import SplitText from "./react-bits/SplitText";
import Stage from "./Stage";
import Week from "./Week";
import Wordmark from "./Wordmark";

// Prata, from the same family of styles as the logo's lettering. It replaces the site-wide heading font on this page.
const headline = localFont({ src: "../fonts/headline.woff2", variable: "--font-display", weight: "400" });

const DEMO_NUMBER = "(708) 286-5133";
const DEMO_TEL = "tel:+17082865133";
// The numbers that reach AutomateCo itself. The demo line above reaches the AI.
export const CONTACT = [["(773) 319-4029", "tel:+17733194029"], ["(773) 931-8079", "tel:+17739318079"]];

// Runs before the page is drawn, so there's no flash of the wrong theme.
const THEME = `(()=>{let t;try{t=localStorage.getItem("theme")}catch{}document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"})()`;

// The black looks have no light version.
const DARK_ONLY = `document.documentElement.dataset.theme="dark"`;

const QUESTIONS = [
  ["What can you automate?", "Answering calls, booking appointments, texting back missed calls, asking for Google reviews, following up with past customers, and answering questions on your website. Start with one, or use several."],
  ["Do I have to change my phone number?", "No. Your number stays the same. Calls you can't pick up forward to the AI."],
  ["Will callers know it's AI?", "It answers in your company's name. If someone asks, it says it's your AI assistant, and anyone who wants a person gets a callback from you."],
  ["What if it doesn't know the answer?", "It only uses your prices, your hours and your open slots. If it's unsure about something, it says you'll call back. You get a summary of every call."],
  ["What does it cost after the two weeks?", "Follow-up automation starts at $100, and past-customer campaigns are $100 per booked job. Missed-call text-back is $250 a month. The AI receptionist is $450 a month and includes text-back. There's no contract, and you can cancel any time."],
  ["What does a website cost?", "It depends on what you need, so we'll quote it on your call."],
];

// `look` picks a colour version: "black" is the live home page, "onyx" is the all-black one at /all-black
// (it builds on "black"), none is the silver version at /silver.
export default function HomePage({ look, credit }) {
  return (
    <div className={`${headline.variable} site${!look ? "" : look === "onyx" || look === "purple" ? ` look-black look-${look}` : ` look-${look}`}`}>
      <script dangerouslySetInnerHTML={{ __html: look ? DARK_ONLY : THEME }} />
      <noscript><style>{".hero h1{visibility:visible!important}"}</style></noscript>
      {look && <link rel="preload" as="image" href={`/chicago-tall-${look === "purple" ? "purple" : "lit"}.webp`} fetchPriority="high" media="(orientation: portrait)" />}
      {look && <link rel="preload" as="image" href={`/chicago-${look === "purple" ? "purple" : "lit"}.webp`} fetchPriority="high" media="(orientation: landscape)" />}
      <a className="skip" href="#main">Skip to content</a>
      <SmoothScroll />
      <Stage look={look} />
      <Nav />
      <BackToTop />
      <Depth />

      <main id="main">
        <section className="hero" id="top">
          <div className="wrap hero-in">
            <SplitText
              tag="h1" text="Stop losing customers to busywork." textAlign="left"
              still="(max-width: 760px)" trigger="load" splitType="words" delay={55} duration={0.8}
            />
            <p>
              <strong>AI automation for Chicago small businesses.</strong> It answers your calls, books appointments,
              asks for reviews and follows up with past customers, so you don&apos;t have to.
            </p>
            <div className="actions">
              <Cta>Start two free weeks</Cta>
              <a className="btn btn-line" href={DEMO_TEL}>Hear it now: {DEMO_NUMBER}</a>
            </div>
            <p className="terms">There&apos;s never a contract, you don&apos;t need a card to start, and you keep your number. The number above is a demo, so nobody&apos;s coming out.</p>
          </div>
        </section>

        <Week />

        <div className="solid" data-solid>
          <Automations />
          <Services look={look} />
          <section className="cost wrap" id="cost">
            <header className="head"><h2>What do missed calls cost you?</h2></header>
            <Calculator />
          </section>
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
          <div className="wrap"><Book demoNumber={DEMO_NUMBER} demoTel={DEMO_TEL} look={look} /></div>
          <div className="contact wrap" id="contact">
            <div>
              <h2>Contact us</h2>
              <p>Have a question first? Call us at either number.</p>
            </div>
            <ul>
              {CONTACT.map(([number, tel]) => (
                <li key={tel}>
                  <a className="contact-tel" href={tel}>
                    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.8a12 12 0 0 0 5.7 5.7L16 13l5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2 2 2 0 0 1 5 3Z" /></svg>
                    {number}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <footer className="wrap">
            <Wordmark />
            <div className="foot">
              <span className="logo"><Logo id="foot" /></span>
              <span><a href={DEMO_TEL}>Demo line {DEMO_NUMBER}</a> (it&apos;s a demo, nobody&apos;s coming)</span>
              <span>© {new Date().getFullYear()} AutomateCo, Chicago, IL</span>
            </div>
            {credit}
          </footer>
        </section>
      </main>
    </div>
  );
}
