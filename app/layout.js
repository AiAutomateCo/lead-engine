import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const title = "AutomateCo | AI receptionist for HVAC companies";
const description =
  "An AI receptionist that answers your calls after hours and when your team is busy, and books the job. Free 2-week pilot for Chicago HVAC shops.";

export const metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "AutomateCo" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport = { themeColor: "#07080b" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
