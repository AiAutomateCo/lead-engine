// Receives the pilot form: checks the answers, saves the lead to Airtable (Deals),
// and always writes it to the Vercel logs too, so a lead is never lost if Airtable fails.
// Then, inside calling hours: the owner's cell rings first (lib/ownerAlert.js). If the owner can't take it,
// or that isn't set up, the AI callback assistant phones the lead (lib/vapi.js).

import { after } from "next/server";
import { airtableConfigured, createLeadFromForm } from "@/lib/airtable";
import { vapiConfigured, insideCallingHours, startCallback, toUsNumber } from "@/lib/vapi";
import { ownerAlertConfigured, startOwnerAlert } from "@/lib/ownerAlert";
import { emailConfigured, sendAfterHoursEmail } from "@/lib/email";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const clean = (v) => (typeof v === "string" ? v.trim().slice(0, 200) : "");
  const lead = {
    name: clean(body.name),
    company: clean(body.company),
    interest: clean(body.interest),
    businessType: clean(body.businessType),
    phone: clean(body.phone),
    email: clean(body.email),
    afterHours: clean(body.afterHours),
    missedCalls: clean(body.missedCalls),
    ad: clean(body.ad).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40), // which ad they came from, if any
    consent: body.consent === true,
    receivedAt: new Date().toISOString(),
  };

  if (!lead.name || !lead.company || lead.phone.replace(/\D/g, "").length < 10) {
    return Response.json({ error: "Please add your name, company and a 10-digit phone number." }, { status: 400 });
  }
  if (!lead.consent) {
    return Response.json({ error: "Please check the consent box." }, { status: 400 });
  }

  console.log("NEW_LEAD", JSON.stringify(lead));
  if (airtableConfigured()) {
    try {
      await createLeadFromForm(lead);
      console.log("NEW_LEAD_SAVED_TO_AIRTABLE");
    } catch (err) {
      console.error("AIRTABLE_ERROR", err.message);
    }
  } else {
    console.error("AIRTABLE_NOT_CONFIGURED: this deployment can't see AIRTABLE_TOKEN and/or AIRTABLE_BASE_ID");
  }

  // The calls start after the reply is sent, so the form never waits on them.
  // A sign-up with the owner's own number is a test, so it skips the hours check. Real leads are only called 8 AM to 9 PM.
  const ownerTest = Boolean(toUsNumber(lead.phone)) && toUsNumber(lead.phone) === toUsNumber(process.env.OWNER_PHONE);
  if (ownerTest) console.log("OWNER_TEST_SIGNUP");

  // Outside calling hours (8 AM to 9 PM Chicago), the lead gets an email right away instead of a call.
  // An owner test sign-up gets it too, so the email can be tried at night.
  if ((!insideCallingHours() || ownerTest) && lead.email) {
    if (!emailConfigured()) console.log("EMAIL_NOT_CONFIGURED");
    else
      after(async () => {
        try {
          console.log("AFTER_HOURS_EMAIL_SENT", await sendAfterHoursEmail(lead));
        } catch (err) {
          console.error("EMAIL_ERROR", err.message);
        }
      });
  }
  if (!insideCallingHours() && !ownerTest) {
    console.log("CALLBACK_SKIPPED_OUTSIDE_CALLING_HOURS");
  } else if (ownerAlertConfigured()) {
    const proto = request.headers.get("x-forwarded-proto") || "https";
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    after(async () => {
      try {
        console.log("OWNER_ALERT_STARTED", await startOwnerAlert(lead, `${proto}://${host}`));
      } catch (err) {
        console.error("OWNER_ALERT_ERROR", err.message);
        await aiCallback(lead); // couldn't ring the owner: the AI takes it
      }
    });
  } else if (vapiConfigured()) {
    after(() => aiCallback(lead));
  } else {
    console.log("CALLBACK_NOT_CONFIGURED");
  }
  return Response.json({ ok: true });
}

async function aiCallback(lead) {
  if (!vapiConfigured()) return console.log("CALLBACK_NOT_CONFIGURED");
  try {
    console.log("CALLBACK_STARTED", await startCallback(lead));
  } catch (err) {
    console.error("CALLBACK_ERROR", err.message);
  }
}
