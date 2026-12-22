// Called by the call list page when you tap Call or Text.
// Protected by a shared key (CALL_LIST_KEY in Vercel) so strangers can't write to your Airtable.

import { airtableConfigured, logActivity } from "@/lib/airtable";

const STATUS = { texted: "Texted", called: "Called" };

export async function POST(request) {
  const key = process.env.CALL_LIST_KEY;
  if (!key || request.headers.get("x-list-key") !== key) {
    return Response.json({ error: "Wrong or missing access key." }, { status: 401 });
  }
  if (!airtableConfigured()) {
    return Response.json({ error: "Airtable isn't set up yet." }, { status: 503 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const status = STATUS[body.action];
  const company = typeof body.company === "string" ? body.company.slice(0, 120) : "";
  const phone = typeof body.phone === "string" ? body.phone.slice(0, 20) : "";
  if (!status || !company || !phone) {
    return Response.json({ error: "Missing company, phone or action." }, { status: 400 });
  }

  try {
    const result = await logActivity({ company, phone, action: body.action });
    return Response.json({ ok: true, ...result });
  } catch (err) {
    console.error("AIRTABLE_ERROR", err.message);
    return Response.json({ error: "Couldn't update Airtable." }, { status: 502 });
  }
}
