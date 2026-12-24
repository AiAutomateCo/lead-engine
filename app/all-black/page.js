import { notFound } from "next/navigation";
import "../site.css";
import "../black.css";
import "./all-black.css";
import HomePage from "../components/HomePage";
import SkylineCredit from "../components/SkylineCredit";

// A version of the home page to look at, with black as the main colour everywhere and blue only in small touches.
// It shows on preview links and locally, and is a 404 on the live site.
export const viewport = { themeColor: "#000000" };
export const metadata = { title: "AutomateCo | All-black version", robots: { index: false, follow: false } };

export default function AllBlack() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <HomePage look="onyx" credit={<SkylineCredit />} />;
}
