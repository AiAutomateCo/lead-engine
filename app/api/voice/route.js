// Missed-call text-back.
// Twilio calls this URL when someone calls your Twilio number. We play a short
// message, hang up, and text the caller back from the same number.
//
// Settings (Vercel → Project → Settings → Environment Variables):
//   TWILIO_ACCOUNT_SID   from the Twilio console home page
//   TWILIO_AUTH_TOKEN    from the Twilio console home page (keep secret)
//   TEXTBACK_MESSAGE     optional: the text the caller receives
//   TEXTBACK_GREETING    optional: what the caller hears before the hang-up

import { isValidTwilioRequest, sendSms, xmlEscape } from "@/lib/twilio";

const DEFAULT_MESSAGE =
  "Hi, this is Northfield Heating & Air. Sorry we missed your call! What can we help you with? Reply here and we'll get you scheduled.";
const DEFAULT_GREETING = "Sorry we missed your call. We're sending you a text right now.";

function twiml(say) {
  const body = say ? `<Say>${xmlEscape(say)}</Say>` : "";
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${body}<Hangup/></Response>`, {
    headers: { "Content-Type": "text/xml" },
  });
}

export async function POST(request) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token } = process.env;
  if (!sid || !token) {
    console.error("TEXTBACK_ERROR missing TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN");
    return twiml("Sorry, this line isn't set up yet.");
  }

  const params = Object.fromEntries(new URLSearchParams(await request.text()));

  // Twilio signs the public URL it called; behind Vercel, rebuild it from the forwarded headers.
  const proto = request.headers.get("x-forwarded-proto") || "https";
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const { pathname, search } = new URL(request.url);
  const url = `${proto}://${host}${pathname}${search}`;

  if (!isValidTwilioRequest({ url, params, signature: request.headers.get("x-twilio-signature"), authToken: token })) {
    console.error("TEXTBACK_ERROR invalid Twilio signature");
    return new Response("Forbidden", { status: 403 });
  }

  const caller = params.From;
  const ourNumber = params.To;
  if (/^\+1\d{10}$/.test(caller || "")) {
    try {
      await sendSms({
        accountSid: sid,
        authToken: token,
        from: ourNumber,
        to: caller,
        body: process.env.TEXTBACK_MESSAGE || DEFAULT_MESSAGE,
      });
      console.log("TEXTBACK_SENT", JSON.stringify({ to: caller, from: ourNumber, at: new Date().toISOString() }));
    } catch (err) {
      console.error("TEXTBACK_ERROR", err.message);
    }
  } else {
    console.log("TEXTBACK_SKIPPED caller is not a US number or is hidden");
  }

  return twiml(process.env.TEXTBACK_GREETING || DEFAULT_GREETING);
}
