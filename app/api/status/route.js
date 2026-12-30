// Shows which settings this deployment can see (yes/no for secrets, never their values),
// and with ?check=airtable, tries to read one row from the Airtable table and reports
// whether it worked and Airtable's exact error if it didn't.

export const dynamic = "force-dynamic";

async function checkAirtable() {
  const { AIRTABLE_TOKEN: token, AIRTABLE_BASE_ID: base, AIRTABLE_TABLE: table = "Deals" } = process.env;
  if (!token || !base) return { ok: false, error: "AIRTABLE_TOKEN or AIRTABLE_BASE_ID is missing" };
  try {
    const res = await fetch(`https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}?maxRecords=1`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, status: res.status, error: out?.error?.message || out?.error?.type || out?.error || "request failed" };
    return { ok: true, fieldsInFirstRow: Object.keys(out.records?.[0]?.fields || {}) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

// With ?check=twilio: whether the owner alert can work, and if not, why. Shows only the last 4 digits of each number.
async function checkTwilio() {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_FROM_NUMBER: from, OWNER_PHONE: owner } = process.env;
  const digits = (v) => String(v || "").replace(/\D/g, "");
  const out = {
    ownerPhoneLast4: digits(owner).slice(-4) || false,
    ownerPhoneLooksRight: /^1?[2-9]\d{2}[2-9]\d{6}$/.test(digits(owner)),
    fromNumberLast4: digits(from).slice(-4) || false,
    fromNumberLooksRight: /^1?[2-9]\d{2}[2-9]\d{6}$/.test(digits(from)),
    sidStartsWithAC: String(sid || "").startsWith("AC"),
  };
  if (!sid || !token) return { ...out, ok: false, error: "TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN is missing" };
  const auth = { Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64") };
  try {
    const acct = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}.json`, { headers: auth });
    const a = await acct.json().catch(() => ({}));
    if (!acct.ok) return { ...out, ok: false, status: acct.status, error: a.message || "Twilio refused the keys" };
    out.accountStatus = a.status;
    out.accountType = a.type; // "Trial" or "Full"
    const tail = digits(from).slice(-10);
    const nums = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/IncomingPhoneNumbers.json?PageSize=50`, { headers: auth });
    const n = await nums.json().catch(() => ({}));
    const owned = (n.incoming_phone_numbers || []).map((x) => digits(x.phone_number).slice(-10));
    out.fromNumberIsInThisAccount = owned.includes(tail);
    out.numbersInAccountLast4 = owned.map((x) => x.slice(-4));
    out.ok = out.ownerPhoneLooksRight && out.fromNumberLooksRight && out.fromNumberIsInThisAccount && a.status === "active";
    return out;
  } catch (err) {
    return { ...out, ok: false, error: err.message };
  }
}

export async function GET(request) {
  const has = (k) => Boolean(process.env[k]);
  const result = {
    deployment: process.env.VERCEL_ENV || "local",
    version: (process.env.VERCEL_GIT_COMMIT_SHA || "local").slice(0, 7),
    airtable: {
      AIRTABLE_TOKEN: has("AIRTABLE_TOKEN"),
      tokenLooksLike: (() => {
        const t = process.env.AIRTABLE_TOKEN || "";
        return {
          length: t.length, // a real token is around 80 characters
          startsWithPat: t.startsWith("pat"),
          hasDot: t.includes("."),
          hasSpacesQuotesOrNewlines: /[\s"']/.test(t),
          startsWithBearer: /^bearer/i.test(t.trim()),
        };
      })(),
      AIRTABLE_BASE_ID: process.env.AIRTABLE_BASE_ID || false, // a base ID is not a secret
      AIRTABLE_TABLE: process.env.AIRTABLE_TABLE || "Deals (default)",
    },
    callList: { CALL_LIST_KEY: has("CALL_LIST_KEY") },
    email: { RESEND_API_KEY: has("RESEND_API_KEY"), EMAIL_FROM: process.env.EMAIL_FROM || false },
    vapiCallback: { VAPI_API_KEY: has("VAPI_API_KEY"), VAPI_PHONE_NUMBER_ID: has("VAPI_PHONE_NUMBER_ID"), VAPI_CALLBACK_ASSISTANT_ID: has("VAPI_CALLBACK_ASSISTANT_ID") },
    twilio: { TWILIO_ACCOUNT_SID: has("TWILIO_ACCOUNT_SID"), TWILIO_AUTH_TOKEN: has("TWILIO_AUTH_TOKEN"), TWILIO_FROM_NUMBER: has("TWILIO_FROM_NUMBER"), OWNER_PHONE: has("OWNER_PHONE") },
  };
  if (new URL(request.url).searchParams.get("check") === "twilio") {
    result.twilioCheck = await checkTwilio();
  }
  if (new URL(request.url).searchParams.get("check") === "airtable") {
    result.airtableCheck = await checkAirtable();
  }
  return Response.json(result);
}
