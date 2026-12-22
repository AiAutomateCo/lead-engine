import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { SITE_URL } from "./site-url";

const display = localFont({ src: "./fonts/display.woff2", variable: "--font-display", weight: "200 900" });
const body = localFont({ src: "./fonts/body.woff2", variable: "--font-body", weight: "100 900" });

const title = "AutomateCo | AI receptionist and websites for small businesses";
const description =
  "An AI receptionist that answers your business calls after hours and when you're busy, books the appointment, and texts you the details. Missed-call text-back and websites too. Two weeks free.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "AutomateCo" },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
