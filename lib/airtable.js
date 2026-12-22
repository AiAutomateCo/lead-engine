// Small helper for writing call-list activity to Airtable.
// Settings (Vercel → Settings → Environment Variables):
//   AIRTABLE_TOKEN     personal access token (scopes: data.records:read, data.records:write)
//   AIRTABLE_BASE_ID   starts with "app…" (from the base's URL)
//   AIRTABLE_TABLE     table name, default "Lead Contacts"
// Field names match the Lead Base → Lead Contacts table:
//   Company name (text), Phone number (text), Contacted on (date), Status (single select, optional)

const API = "https://api.airtable.com/v0";

const F = {
  company: "Company name",
  phone: "Phone number",
  date: "Contacted on",
  status: "Status",
};

// Statuses the call list is allowed to overwrite. A lead you've moved further
// along (e.g. "Demo booked") keeps its status; only the date updates.
const EARLY = new Set(["", "New", "Called", "Texted", "No answer"]);

function config() {
  const { AIRTABLE_TOKEN: token, AIRTABLE_BASE_ID: base, AIRTABLE_TABLE: table = "Lead Contacts" } = process.env;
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

// Writes the record. If the table is missing one of our optional fields (e.g. Status),
// Airtable names it in the error; we drop that field and try again (up to 3 times).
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

export function airtableConfigured() {
  return config() !== null;
}

export async function logActivity({ company, phone, status }) {
  const cfg = config();
  if (!cfg) throw new Error("Airtable is not set up");
  const today = new Date().toISOString().slice(0, 10);
  const digits = phone.replace(/\D/g, "").slice(-10);

  // Match on the last 10 digits, so "(312) 858-0358" and "312-858-0358" count as the same number.
  const formula = `RIGHT(REGEX_REPLACE({${F.phone}}&'', '[^0-9]', ''), 10)='${digits}'`;
  const found = await call(cfg, `?maxRecords=1&filterByFormula=${encodeURIComponent(formula)}`);
  const existing = found.records?.[0];

  if (existing) {
    const fields = { [F.date]: today };
    if (EARLY.has(existing.fields?.[F.status] || "")) fields[F.status] = status;
    await write(cfg, "PATCH", { id: existing.id, fields });
    return { updated: true };
  }
  await write(cfg, "POST", { fields: { [F.company]: company, [F.phone]: phone, [F.status]: status, [F.date]: today } });
  return { created: true };
}

// Saves a pilot sign-up from the website form as a new lead.
export async function createLeadFromForm(lead) {
  const cfg = config();
  if (!cfg) throw new Error("Airtable is not set up");
  const [first, ...rest] = lead.name.split(/\s+/);
  const notes = [
    "Source: website pilot form",
    lead.interest && `Interested in: ${lead.interest === "both" ? "receptionist and website" : lead.interest}`,
    lead.businessType && `Kind of business: ${lead.businessType}`,
    lead.afterHours && `After hours now: ${lead.afterHours}`,
    lead.missedCalls && `Missed calls in a busy week: ${lead.missedCalls}`,
    `Consent to calls/texts incl. AI voice: yes (${lead.receivedAt})`,
  ].filter(Boolean).join("\n");
  const fields = {
    "First name": first,
    "Last name": rest.join(" "),
    [F.company]: lead.company,
    [F.phone]: lead.phone,
    Email: lead.email,
    Notes: notes,
    [F.status]: "New",
  };
  for (const k of Object.keys(fields)) if (!fields[k]) delete fields[k];
  await write(cfg, "POST", { fields });
}
