import { notFound } from "next/navigation";
import "../site.css";
import "./black.css";
import HomePage from "../components/HomePage";

// A colour demo of the home page: black, dark metallic blue and dark silver, over a 3D Chicago.
// It shows on preview links and locally, and is a 404 on the live site.
export const metadata = { title: "AutomateCo | Black demo", robots: { index: false, follow: false } };

// The City of Chicago asks for this wording wherever something made from its data is shown.
const CREDIT = (
  <details className="credit">
    <summary>About the skyline</summary>
    <p>
      The skyline is a 3D render made for this page from the City of Chicago&apos;s building footprints. This site provides
      applications using data that has been modified for use from its original source, www.cityofchicago.org, the official
      website of the City of Chicago. The City of Chicago makes no claims as to the content, accuracy, timeliness, or
      completeness of any of the data provided at this site. The data provided at this site is subject to change at any time.
      It is understood that the data provided at this site is being used at one&apos;s own risk.
    </p>
  </details>
);

export default function BlackDemo() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <HomePage look="black" credit={CREDIT} />;
}
