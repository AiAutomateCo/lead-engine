import "./site.css";
import "./black.css";
import HomePage, { CONTACT } from "./components/HomePage";
import { SITE_URL } from "./site-url";

export const viewport = { themeColor: "#000000" };
export const metadata = { alternates: { canonical: "/" } };

// The business details, in the form Google reads. Only facts that are also shown on the page.
const BUSINESS = {
  "@context": "https://schema.org", "@type": "Organization", name: "AutomateCo", url: SITE_URL, logo: `${SITE_URL}/icon.svg`,
  address: { "@type": "PostalAddress", addressLocality: "Chicago", addressRegion: "IL", addressCountry: "US" },
  contactPoint: CONTACT.map(([, tel]) => ({ "@type": "ContactPoint", contactType: "sales", telephone: tel.replace("tel:", "") })),
};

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

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BUSINESS) }} />
      <HomePage look="black" credit={CREDIT} />
    </>
  );
}
