import { Archivo, Inter } from "next/font/google";
import "./globals.css";

const display = Archivo({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  title: "AutomateCo | AI receptionist for HVAC companies",
  description:
    "An AI receptionist that answers your calls after hours and when your team is busy, and books the job. Free 2-week pilot for Chicago HVAC shops.",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
