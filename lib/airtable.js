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

// Writes the record; if the table has no Status field yet, writes the rest without it.
async function write(cfg, method, record) {
  try {
    return await call(cfg, "", { method, body: JSON.stringify({ typecast: true, records: [record] }) });
  } catch (err) {
    if (err.type === "UNKNOWN_FIELD_NAME" && record.fields[F.status] !== undefined) {
      const { [F.status]: _drop, ...rest } = record.fields;
      return call(cfg, "", { method, body: JSON.stringify({ typecast: true, records: [{ ...record, fields: rest }] }) });
    }
    throw err;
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
