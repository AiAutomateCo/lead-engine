// "Call me first, AI if I miss it."
// When someone signs up, Twilio rings the owner's cell: "New lead: Mike from Lakeview Comfort. Press 1 to call them now."
// Press 1 and Twilio connects the owner to the lead. No answer, voicemail, or no key pressed: the AI callback (lib/vapi.js) calls the lead.
//
// Settings (Vercel → Settings → Environment Variables):
//   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN   from the Twilio console
//   TWILIO_FROM_NUMBER                      the Twilio number to call from, like +17372583478
//   OWNER_PHONE                             the owner's cell, like +17733194029

import crypto from "node:crypto";
import { toUsNumber } from "./vapi.js";

const MAX_AGE_MS = 30 * 60 * 1000; // a lead link is good for 30 minutes

export function ownerAlertConfigured() {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER, OWNER_PHONE } = process.env;
  return Boolean(TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && toUsNumber(TWILIO_FROM_NUMBER) && toUsNumber(OWNER_PHONE));
}

// The lead travels between Twilio's requests inside the URL, signed so nobody can change it or reuse an old one.
const sign = (data) => crypto.createHmac("sha256", process.env.TWILIO_AUTH_TOKEN).update(data).digest("base64url");

export function packLead(lead) {
  const data = Buffer.from(
    JSON.stringify({ n: lead.name, c: lead.company, p: lead.phone, a: lead.afterHours, m: lead.missedCalls, t: Date.now() }),
  ).toString("base64url");
  return `${data}.${sign(data)}`;
}

export function unpackLead(token) {
  const [data, mac] = String(token || "").split(".");
  if (!data || !mac) return null;
  const a = Buffer.from(mac);
  const b = Buffer.from(sign(data));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const v = JSON.parse(Buffer.from(data, "base64url").toString());
  if (Date.now() - v.t > MAX_AGE_MS) return null;
  return { name: v.n, company: v.c, phone: v.p, afterHours: v.a, missedCalls: v.m };
}

export async function startOwnerAlert(lead, baseUrl) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_FROM_NUMBER, OWNER_PHONE } = process.env;
  const t = encodeURIComponent(packLead(lead));
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Calls.json`, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      To: toUsNumber(OWNER_PHONE),
      From: toUsNumber(TWILIO_FROM_NUMBER),
      Url: `${baseUrl}/api/owner-alert?step=ask&t=${t}`,
      StatusCallback: `${baseUrl}/api/owner-alert?step=status&t=${t}`,
      StatusCallbackEvent: "completed",
      Timeout: "20", // ring the owner for about 20 seconds
    }),
    signal: AbortSignal.timeout(10000),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${out.message || "call failed"}`);
  return out.sid;
}
