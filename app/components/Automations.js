// Everything we automate, at a glance: what happens in the business, and what then happens by itself.
// Only things we sell (marketing/brand.md). Review requests go to every customer, not only happy ones: Google's rule.
const JOBS = [
  ["A call comes in while you're busy", "AI answers in your company's name and books the appointment"],
  ["You miss a call", "A text goes out from your number within seconds"],
  ["Someone has a question on your website", "Chat answers it and offers them a time"],
  ["You finish a job", "Every customer gets asked for a Google review"],
  ["A customer hasn't been back in a while", "They get a message inviting them back"],
];

export default function Automations() {
  return (
    <section className="autos wrap" id="automation">
      <header className="head">
        <h2>What we automate for you</h2>
        <p>Start with one, or run them together.</p>
      </header>
      <dl data-rise="">
        {JOBS.map(([when, then]) => (
          <div key={when}><dt>{when}</dt><dd>{then}</dd></div>
        ))}
      </dl>
    </section>
  );
}
