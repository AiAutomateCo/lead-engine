// Twilio calls this during the owner's lead alert (see lib/ownerAlert.js).
//   step=ask     the owner answered: read out the lead, wait for a key
//   step=pick    1 = connect the owner to the lead; anything else, or nothing (voicemail), = the AI calls the lead.
//                If the owner answers and hangs up without pressing a key, Twilio doesn't report it, so nobody calls the lead.
//   step=status  the alert call ended; if the owner never answered, the AI calls the lead

import { after } from "next/server";
import { isValidTwilioRequest, xmlEscape } from "@/lib/twilio";
import { unpackLead } from "@/lib/ownerAlert";
import { startCallback, toUsNumber, vapiConfigured } from "@/lib/vapi";

const xml = (inner) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${inner}</Response>`, { headers: { "Content-Type": "text/xml" } });

function aiCalls(lead, why) {
  if (!vapiConfigured()) {
    console.log("OWNER_ALERT_NO_AI", why);
    return;
  }
  after(async () => {
    try {
      console.log("OWNER_ALERT_AI_CALLING", why, await startCallback(lead));
    } catch (err) {
      console.error("CALLBACK_ERROR", err.message);
    }
  });
}

export async function POST(request) {
  const token = process.env.TWILIO_AUTH_TOKEN;
  const params = Object.fromEntries(new URLSearchParams(await request.text()));
  const proto = request.headers.get("x-forwarded-proto") || "https";
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const { pathname, search, searchParams } = new URL(request.url);
  if (!isValidTwilioRequest({ url: `${proto}://${host}${pathname}${search}`, params, signature: request.headers.get("x-twilio-signature"), authToken: token })) {
    console.error("OWNER_ALERT_ERROR invalid Twilio signature");
    return new Response("Forbidden", { status: 403 });
  }

  const step = searchParams.get("step");
  const t = searchParams.get("t");
  const lead = unpackLead(t);
  if (!lead) {
    console.error("OWNER_ALERT_ERROR lead link invalid or older than 30 minutes");
    return xml("<Say>Sorry, this lead alert has expired.</Say><Hangup/>");
  }
  const here = `${pathname}?t=${encodeURIComponent(t)}`;

  if (step === "ask") {
    const who = `${lead.name || "Someone"} from ${lead.company || "a business"}`;
    const say = `New lead. ${who}. Press 1 to call them now, or press 2 for the A.I. to call them.`;
    return xml(
      `<Gather numDigits="1" timeout="8" action="${xmlEscape(`${here}&step=pick`)}"><Say>${xmlEscape(say)}</Say><Pause length="1"/><Say>${xmlEscape(say)}</Say></Gather>` +
        `<Redirect>${xmlEscape(`${here}&step=pick`)}</Redirect>`,
    );
  }

  if (step === "pick") {
    const number = toUsNumber(lead.phone);
    if (params.Digits === "1" && number) {
      console.log("OWNER_ALERT_CONNECTING");
      return xml(
        `<Say>Connecting you now.</Say><Dial callerId="${xmlEscape(toUsNumber(process.env.TWILIO_FROM_NUMBER))}" timeout="25" action="${xmlEscape(`${here}&step=dialed`)}"><Number>${number}</Number></Dial>`,
      );
    }
    aiCalls(lead, params.Digits ? "owner pressed " + params.Digits : "no key pressed (busy or voicemail)");
    return xml("<Say>Okay. The A.I. is calling them now.</Say><Hangup/>");
  }

  if (step === "dialed") {
    const s = params.DialCallStatus;
    console.log("OWNER_ALERT_DIAL_RESULT", s);
    return xml(s === "completed" ? "<Hangup/>" : "<Say>They didn't pick up. Try them again in a few minutes.</Say><Hangup/>");
  }

  if (step === "status") {
    // The owner never picked up: the AI takes it. If they did pick up, "pick" already handled it.
    if (["no-answer", "busy", "failed", "canceled"].includes(params.CallStatus)) aiCalls(lead, "owner " + params.CallStatus);
    return new Response(null, { status: 204 });
  }

  return new Response("Unknown step", { status: 400 });
}
