import "./site.css";
import "./black.css";
import HomePage, { CONTACT } from "./components/HomePage";
import SkylineCredit from "./components/SkylineCredit";
import { SITE_URL } from "./site-url";

export const viewport = { themeColor: "#000000" };
export const metadata = { alternates: { canonical: "/" } };

// The business details, in the form Google reads. Only facts that are also shown on the page.
const BUSINESS = {
  "@context": "https://schema.org", "@type": "Organization", name: "AutomateCo", url: SITE_URL, logo: `${SITE_URL}/icon.svg`,
  address: { "@type": "PostalAddress", addressLocality: "Chicago", addressRegion: "IL", addressCountry: "US" },
  contactPoint: CONTACT.map(([, tel]) => ({ "@type": "ContactPoint", contactType: "sales", telephone: tel.replace("tel:", "") })),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BUSINESS) }} />
      <HomePage look="black" credit={<SkylineCredit />} />
    </>
  );
}
