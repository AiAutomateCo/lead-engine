import Logo from "./Logo";
import Wordmark from "./Wordmark";
import { DEMO_NUMBER, DEMO_TEL } from "./demo-line";

// The sign-off at the bottom of a page. `credit` goes with the skyline picture (components/credit.js).
export default function Footer({ credit }) {
  return (
    <footer className="wrap">
      <Wordmark />
      <div className="foot">
        <span className="logo"><Logo id="foot" /></span>
        <a href={DEMO_TEL}>Demo line {DEMO_NUMBER}</a>
        <span>© {new Date().getFullYear()} AutomateCo, Chicago, IL</span>
      </div>
      {credit}
    </footer>
  );
}
