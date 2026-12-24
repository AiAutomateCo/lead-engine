import "./hands-full.css";

const DEMO = "(708) 286-5133";
const DEMO_TEL = "+17082865133";

// DRAFT, not live. "Hands full" section for /hvac: goes in app/hvac/page.js, between the blue strip and the calculator.
// Uses .band, .wrap, .sub, .btn and .fine from hvac.css. Without a picture, the place for it stays a plain dark panel.
export default function HandsFull({ picture }) {
  return (
    <section className="band alt hands">
      <div className="wrap hands-in">
        <div className="hands-pic">
          {picture && <img src={picture} alt="Example call: a phone rings on the floor while a tech works with both hands inside an open furnace" loading="lazy" />}
        </div>
        <div>
          <h2>Both hands in a furnace. Guess what&apos;s ringing.</h2>
          <p className="sub">
            Leave it. Our AI answers in your shop&apos;s name, books the job and texts you the details. Call and pretend
            your heat&apos;s out.
          </p>
          <a className="btn primary" href={`tel:${DEMO_TEL}`}>Call the demo: {DEMO}</a>
          <p className="fine">Two weeks free. No contract, no card, keep your number.</p>
        </div>
      </div>
    </section>
  );
}
