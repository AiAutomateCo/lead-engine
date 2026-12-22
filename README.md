# lead-engine

AutomateCo's website (AI receptionist and websites) and its sign-up form (Next.js on Vercel).

- `app/page.js`, `app/site.css`: the landing page
- `app/hvac/`: the HVAC landing page for ads (`/hvac`), with its own styles
- `app/components/stage/scene.js`: the 3D turbine (168 blades, one per hour of the week) that becomes the week chart and the call waveform
- `app/components/calls.js`: the example calls and example website text for each kind of business
- `app/LeadForm.js`: the pilot form
- `app/api/lead/route.js`: checks form submissions, saves them to Airtable, and logs them to Vercel

Run locally: `npm install`, then `npm run dev`.

## Missed-call text-back (`app/api/voice/route.js`)

When someone calls your Twilio number, Twilio sends the call here. The caller hears a short
message, the call ends, and they get a text back from the same number.

Setup:
1. Vercel → Project → Settings → Environment Variables: add `TWILIO_ACCOUNT_SID` and
   `TWILIO_AUTH_TOKEN` (from the Twilio console). Optional: `TEXTBACK_MESSAGE`, `TEXTBACK_GREETING`.
2. Redeploy.
3. Twilio → Phone Numbers → your number → Voice → "A call comes in": Webhook,
   `https://<your-vercel-domain>/api/voice`, HTTP POST.

## Call list → Airtable (`/call-list`, `app/api/activity/route.js`)

Tapping Call or Text on `/call-list` updates the company in Airtable (Status + Last contacted).

Setup (Vercel → Settings → Environment Variables, then Redeploy):
- `CALL_LIST_KEY`: any password you choose; enter it once at the top of `/call-list`
- `AIRTABLE_TOKEN`: Airtable personal access token (scopes `data.records:read`, `data.records:write`, access to your base)
- `AIRTABLE_BASE_ID`: starts with `app…`
- `AIRTABLE_TABLE`: table name (default `Lead Contacts`)

Uses the Lead Contacts fields: `Company name`, `Phone number`, `Contacted on` (date), and `Status` (single select, optional: add it to track Called/Texted).
