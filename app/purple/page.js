import { notFound } from "next/navigation";
import "../site.css";
import "../black.css";
import "./purple.css";
import HomePage from "../components/HomePage";
import SkylineCredit from "../components/SkylineCredit";

// The home page in black and purple, to compare with the blue one.
// It shows on preview links and locally, and is a 404 on the live site.
export const viewport = { themeColor: "#000000" };
export const metadata = { title: "AutomateCo | Black and purple version", robots: { index: false, follow: false } };

export default function Purple() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <HomePage look="purple" credit={<SkylineCredit />} />;
}
