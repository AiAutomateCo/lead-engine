// Receives the pilot form. For now it checks the answers and writes them to the
// Vercel logs (Vercel dashboard → your project → Logs). Next steps will save them
// to Supabase and trigger the Vapi qualifier call.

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
  return Response.json({ ok: true });
}
