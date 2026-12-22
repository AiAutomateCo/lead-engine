// Shows which settings this deployment can see: yes/no only, never the values.
// Open https://<your-site>/api/status to check after changing settings in Vercel.

export const dynamic = "force-dynamic";

export async function GET() {
  const has = (k) => Boolean(process.env[k]);
  return Response.json({
    deployment: process.env.VERCEL_ENV || "local",
    airtable: { AIRTABLE_TOKEN: has("AIRTABLE_TOKEN"), AIRTABLE_BASE_ID: has("AIRTABLE_BASE_ID"), AIRTABLE_TABLE: process.env.AIRTABLE_TABLE || "Lead Contacts (default)" },
    callList: { CALL_LIST_KEY: has("CALL_LIST_KEY") },
    twilio: { TWILIO_ACCOUNT_SID: has("TWILIO_ACCOUNT_SID"), TWILIO_AUTH_TOKEN: has("TWILIO_AUTH_TOKEN") },
  });
}
