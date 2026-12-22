import { notFound } from "next/navigation";
import "../site.css";
import HomePage from "../components/HomePage";

// The earlier blue and gunmetal silver version of the home page, with dark and light mode.
// It shows on preview links and locally, and is a 404 on the live site.
export const metadata = { title: "AutomateCo | Silver version", robots: { index: false, follow: false } };

export default function Silver() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <HomePage />;
}
