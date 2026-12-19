import "./globals.css";

export const metadata = {
  title: "AutomateCo | AI receptionist for HVAC companies",
  description:
    "An AI receptionist that answers your calls after hours and when your team is busy, and books the job. Free 2-week pilot for Chicago HVAC shops.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
