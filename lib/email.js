// Sends the after-hours email to a new sign-up, through Resend.
// Settings (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY   from Resend → API Keys
//   EMAIL_FROM       the sender, on the verified automateco.org domain, like: Ibrahim at AutomateCo <ibrahim@automateco.org>
//                    Replies go to the same address.

import { xmlEscape as esc } from "./twilio.js";

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && /@automateco\.org>?$/i.test(process.env.EMAIL_FROM || ""));
}

export function afterHoursEmail(lead) {
  const first = (lead.name || "").split(/\s+/)[0] || "there";
  const company = lead.company || "your shop";
  const subject = `Got your request, ${first}`;
  const lines = [
    `Hi ${first},`,
    `Thanks for asking about two free weeks of the AI receptionist for ${company}. It's after hours here, so I'll call you first thing in the morning.`,
    `Want to hear it tonight? Call (708) 286-5133 and pretend your heat's out. That's what your callers would hear when you can't pick up.`,
    `If another time works better for a call, just reply to this email.`,
    `Ibrahim\nAutomateCo, Chicago\n(773) 319-4029`,
  ];
  const text = lines.join("\n\n");
  const html = lines.map((l) => `<p>${esc(l).replace(/\n/g, "<br>")}</p>`).join("");
  return { subject, text, html };
}

export async function sendAfterHoursEmail(lead) {
  const { RESEND_API_KEY, EMAIL_FROM } = process.env;
  const { subject, text, html } = afterHoursEmail(lead);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: EMAIL_FROM, to: [lead.email], reply_to: EMAIL_FROM.replace(/^.*</, "").replace(/>$/, ""), subject, text, html }),
    signal: AbortSignal.timeout(10000),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Resend ${res.status}: ${out.message || "send failed"}`);
  return out.id;
}
