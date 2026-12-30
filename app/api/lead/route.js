// Receives the pilot form: checks the answers, saves the lead to Airtable (Deals),
// and always writes it to the Vercel logs too, so a lead is never lost if Airtable fails.
// Then, inside calling hours, the AI callback assistant phones them (see lib/vapi.js).

import { after } from "next/server";
import { airtableConfigured, createLeadFromForm } from "@/lib/airtable";
import { vapiConfigured, insideCallingHours, startCallback } from "@/lib/vapi";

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

  // The AI callback runs after the reply is sent, so the form never waits on it.
  if (!vapiConfigured()) {
    console.log("CALLBACK_NOT_CONFIGURED");
  } else if (!insideCallingHours()) {
    console.log("CALLBACK_SKIPPED_OUTSIDE_CALLING_HOURS");
  } else {
    after(async () => {
      try {
        const id = await startCallback(lead);
        console.log("CALLBACK_STARTED", id);
      } catch (err) {
        console.error("CALLBACK_ERROR", err.message);
      }
    });
  }
  return Response.json({ ok: true });
}
