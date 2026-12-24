// Writes call-list activity and website sign-ups to Airtable.
// Settings (Vercel → Settings → Environment Variables):
//   AIRTABLE_TOKEN     personal access token (scopes: data.records:read, data.records:write;
//                      access: the "AI Arbitrage Deal Flow Tracker" base)
//   AIRTABLE_BASE_ID   starts with "app…" (from the base's URL)
//   AIRTABLE_TABLE     table name, default "Deals"
//
// Columns used in the Deals table:
//   Company (text), Phone (phone), Owner Name (text), Source (single select),
//   Angle (text), Status (single select: To Call / Called - No Answer / Called - Talked / …),
//   Call Result (single select: No answer / Gatekeeper / Interested / Not interested / …),
//   Call Attempts (number)

const API = "https://api.airtable.com/v0";

const F = {
  company: "Company",
  phone: "Phone",
  owner: "Owner Name",
  source: "Source",
  angle: "Angle",
  status: "Status",
  result: "Call Result",
  attempts: "Call Attempts",
};

function config() {
  const { AIRTABLE_TOKEN: token, AIRTABLE_BASE_ID: base, AIRTABLE_TABLE: table = "Deals" } = process.env;
  if (!token || !base) return null;
  return { token, url: `${API}/${base}/${encodeURIComponent(table)}` };
}

async function call(cfg, path, init = {}) {
  const res = await fetch(cfg.url + path, {
    ...init,
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(`Airtable ${res.status}: ${out?.error?.message || out?.error?.type || "request failed"}`);
    err.type = out?.error?.type;
    throw err;
  }
  return out;
}

// Writes the record. If the table is missing one of our fields, Airtable names it in
// the error; we drop that field and try again (up to 3 times).
async function write(cfg, method, record) {
  let fields = { ...record.fields };
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await call(cfg, "", { method, body: JSON.stringify({ typecast: true, records: [{ ...record, fields }] }) });
    } catch (err) {
      const m = err.type === "UNKNOWN_FIELD_NAME" && err.message.match(/Unknown field name: \\?"([^"\\]+)/);
      if (!m || !(m[1] in fields) || attempt === 3) throw err;
      console.warn("AIRTABLE_SKIP_FIELD", m[1]);
      const { [m[1]]: _drop, ...rest } = fields;
      fields = rest;
    }
  }
}

// Finds a row by phone, matching on the last 10 digits so formatting doesn't matter.
async function findByPhone(cfg, phone) {
  const digits = phone.replace(/\D/g, "").slice(-10);
  const formula = `RIGHT(REGEX_REPLACE({${F.phone}}&'', '[^0-9]', ''), 10)='${digits}'`;
  const found = await call(cfg, `?maxRecords=1&filterByFormula=${encodeURIComponent(formula)}`);
  return found.records?.[0] || null;
}

export function airtableConfigured() {
  return config() !== null;
}

// Call list taps.
//   called → Call Attempts + 1
//   texted → (you texted because nobody answered) Status "Called - No Answer" and
//            Call Result "No answer", but only if those are still empty / "To Call",
//            so a lead you've moved further along keeps its status.
export async function logActivity({ company, phone, action }) {
  const cfg = config();
  if (!cfg) throw new Error("Airtable is not set up");
  const existing = await findByPhone(cfg, phone);
  const cur = existing?.fields || {};
  const fields = {};

  if (action === "called") {
    fields[F.attempts] = (Number(cur[F.attempts]) || 0) + 1;
  }
  if (action === "texted") {
    if (!cur[F.status] || cur[F.status] === "To Call") fields[F.status] = "Called - No Answer";
    if (!cur[F.result]) fields[F.result] = "No answer";
  }

  if (existing) {
    if (Object.keys(fields).length) await write(cfg, "PATCH", { id: existing.id, fields });
    return { updated: true };
  }
  await write(cfg, "POST", { fields: { [F.company]: company, [F.phone]: phone, [F.status]: "To Call", ...fields } });
  return { created: true };
}

// Saves a pilot sign-up from the website form as a new row.
export async function createLeadFromForm(lead) {
  const cfg = config();
  if (!cfg) throw new Error("Airtable is not set up");
  const angle = [
    "Website pilot form",
    lead.ad && `ad: ${lead.ad}`,
    lead.interest && `interested in: ${lead.interest === "both" ? "receptionist and website" : lead.interest}`,
    lead.businessType && `kind of business: ${lead.businessType}`,
    lead.afterHours && `after hours: ${lead.afterHours}`,
    lead.missedCalls && `missed calls/week: ${lead.missedCalls}`,
    lead.email && `email: ${lead.email}`,
    `consent to calls/texts incl. AI voice: yes (${lead.receivedAt})`,
  ].filter(Boolean).join(" · ");
  const fields = {
    [F.company]: lead.company,
    [F.phone]: lead.phone,
    [F.owner]: lead.name,
    [F.source]: "Website form",
    [F.angle]: angle,
    [F.status]: "To Call",
  };
  for (const k of Object.keys(fields)) if (!fields[k]) delete fields[k];
  await write(cfg, "POST", { fields });
}
