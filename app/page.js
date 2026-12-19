import LeadForm from "./LeadForm";

const DEMO_NUMBER = "(708) 286-5133";
const DEMO_TEL = "+17082865133";

export default function Home() {
  return (
    <main>
      <header className="hero">
        <div className="wrap">
          <h1>Never miss a no-heat call again.</h1>
          <p>
            AutomateCo&apos;s AI receptionist answers your calls after hours and when your team is busy,
            books the job, and texts you the details. Free 2-week pilot for a few Chicago HVAC shops.
          </p>
          <div className="cta">
            <a className="btn light" href="#pilot">Start my free pilot</a>
            <a className="btn ghost" href={`tel:${DEMO_TEL}`}>Hear it: call {DEMO_NUMBER}</a>
          </div>
        </div>
      </header>

      <section>
        <div className="wrap">
          <h2>How it works</h2>
          <div className="steps">
            <div><b>1. A call goes unanswered</b>You&apos;re on a job, or it&apos;s 10pm. Your phone forwards the call.</div>
            <div><b>2. The receptionist picks up</b>It answers in your company&apos;s name, asks what&apos;s wrong, where and when, using your prices and open slots.</div>
            <div><b>3. The job gets booked</b>You get a text summary on your phone. Gas leak or CO alarm? It tells them to leave and call 911.</div>
          </div>
        </div>
      </section>

      <section className="panel" id="pilot">
        <div className="wrap grid">
          <div>
            <h2>The free 2-week pilot</h2>
            <ul className="checks">
              <li>We set it up on your number. You keep your number.</li>
              <li>It only answers when you can&apos;t: nights, weekends, busy times.</li>
              <li>No contract, no card to start.</li>
              <li>After 2 weeks: $450/month if you keep it, or turn it off.</li>
            </ul>
            <p>Want to hear it first? Call <a href={`tel:${DEMO_TEL}`}>{DEMO_NUMBER}</a> and pretend your heat&apos;s out.</p>
          </div>
          <LeadForm />
        </div>
      </section>

      <footer>
        <div className="wrap">© {new Date().getFullYear()} AutomateCo · Chicago, IL</div>
      </footer>
    </main>
  );
}
