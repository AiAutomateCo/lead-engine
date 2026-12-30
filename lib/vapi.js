// Starts an AI phone call to a new sign-up, through Vapi.
// Settings (Vercel → Settings → Environment Variables):
//   VAPI_API_KEY                the private key from Vapi → API Keys
//   VAPI_PHONE_NUMBER_ID        the ID of the Vapi number to call from: (708) 286-5133
//   VAPI_CALLBACK_ASSISTANT_ID  the "AutomateCo Callback" assistant
// The assistant's prompt can use {{firstName}}, {{name}}, {{company}}, {{afterHours}} and {{missedCalls}}.

const TZ = "America/Chicago";
// Calls only between 8 AM and 9 PM in Chicago (the TCPA's calling hours).
const OPEN_HOUR = 8;
const CLOSE_HOUR = 21;

export function vapiConfigured() {
  const { VAPI_API_KEY, VAPI_PHONE_NUMBER_ID, VAPI_CALLBACK_ASSISTANT_ID } = process.env;
  return Boolean(VAPI_API_KEY && VAPI_PHONE_NUMBER_ID && VAPI_CALLBACK_ASSISTANT_ID);
}

export function insideCallingHours(now = new Date()) {
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).format(now));
  return hour >= OPEN_HOUR && hour < CLOSE_HOUR;
}

// US numbers only, as +1XXXXXXXXXX. Returns null for anything else.
export function toUsNumber(phone) {
  const d = String(phone || "").replace(/\D/g, "");
  const ten = d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(ten) ? `+1${ten}` : null;
}

export async function startCallback(lead) {
  const { VAPI_API_KEY, VAPI_PHONE_NUMBER_ID, VAPI_CALLBACK_ASSISTANT_ID } = process.env;
  const number = toUsNumber(lead.phone);
  if (!number) throw new Error("not a US phone number");
  const firstName = (lead.name || "").split(/\s+/)[0] || "there";

  const res = await fetch("https://api.vapi.ai/call", {
    method: "POST",
    headers: { Authorization: `Bearer ${VAPI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      assistantId: VAPI_CALLBACK_ASSISTANT_ID,
      phoneNumberId: VAPI_PHONE_NUMBER_ID,
      customer: { number, name: (lead.name || "").slice(0, 40) || undefined },
      assistantOverrides: {
        variableValues: {
          firstName,
          name: lead.name || "",
          company: lead.company || "your shop",
          afterHours: lead.afterHours || "not given",
          missedCalls: lead.missedCalls || "not given",
        },
      },
    }),
    signal: AbortSignal.timeout(10000),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Vapi ${res.status}: ${[].concat(out.message || out.error || "request failed").join("; ")}`);
  return out.id;
}
