// Small helper for writing call-list activity to Airtable.
// Settings (Vercel → Settings → Environment Variables):
//   AIRTABLE_TOKEN     personal access token (scopes: data.records:read, data.records:write)
//   AIRTABLE_BASE_ID   starts with "app…" (from the base's URL)
//   AIRTABLE_TABLE     table name, default "Leads"
// The table needs these fields: Company (text), Phone (text), Status (single select), Last contacted (date).

const API = "https://api.airtable.com/v0";

// Statuses the call list is allowed to overwrite. A lead you've moved further
// along (e.g. "Demo booked") keeps its status; only "Last contacted" updates.
const EARLY = new Set(["", "New", "Called", "Texted", "No answer"]);

function config() {
  const { AIRTABLE_TOKEN: token, AIRTABLE_BASE_ID: base, AIRTABLE_TABLE: table = "Leads" } = process.env;
  if (!token || !base) return null;
  return { token, url: `${API}/${base}/${encodeURIComponent(table)}` };
}

async function call(cfg, path, init = {}) {
  const res = await fetch(cfg.url + path, {
    ...init,
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Airtable ${res.status}: ${out?.error?.message || out?.error?.type || "request failed"}`);
  return out;
}

export function airtableConfigured() {
  return config() !== null;
}

export async function logActivity({ company, phone, status }) {
  const cfg = config();
  if (!cfg) throw new Error("Airtable is not set up");
  const today = new Date().toISOString().slice(0, 10);
  const formula = `{Phone}='${phone.replace(/'/g, "")}'`;
  const found = await call(cfg, `?maxRecords=1&filterByFormula=${encodeURIComponent(formula)}`);
  const existing = found.records?.[0];

  if (existing) {
    const fields = { "Last contacted": today };
    if (EARLY.has(existing.fields?.Status || "")) fields.Status = status;
    await call(cfg, "", { method: "PATCH", body: JSON.stringify({ typecast: true, records: [{ id: existing.id, fields }] }) });
    return { updated: true };
  }
  await call(cfg, "", {
    method: "POST",
    body: JSON.stringify({ typecast: true, records: [{ fields: { Company: company, Phone: phone, Status: status, "Last contacted": today } }] }),
  });
  return { created: true };
}
