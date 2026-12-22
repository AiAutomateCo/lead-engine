# lead-engine

AutomateCo's website (AI receptionist and websites) and its sign-up form (Next.js on Vercel).

- `app/components/HomePage.js`, `app/site.css`: the home page (dark and light mode), shown by `app/page.js`
- `app/black/`: a colour demo of the same page at `/black` (black, dark metallic blue, dark silver, 3D Chicago). It only shows on previews and locally; the live site returns a 404.
  The skyline (`public/chicago*.webp`) is a 3D render made from the City of Chicago's building footprints. Keep the credit in the footer: the city's data terms ask for it.
- `app/components/Logo.js`: the logo (the Loop mark and lettering). `app/icon.svg` is the browser-tab version
- Colours: the tokens at the top of `app/site.css`. Blue means the visitor; silver (dark mode) or black (light mode) means AutomateCo
- `app/hvac/`: the HVAC landing page for ads (`/hvac`), with its own styles
- `app/LeadForm.js`: the "Have us call you" form
- `app/components/Book.js`: the Calendly booking calendar (the link is at the top of the file)
- `app/components/services-data.js`: service names, prices and descriptions
- `app/components/calls.js`: the example calls and example website text for each kind of business
- `app/api/lead/route.js`: checks form submissions, saves them to Airtable, and logs them to Vercel

What moves the home page:

- **Lenis** (smooth scrolling): `app/components/SmoothScroll.js`. This is the only instance; don't start a second one.
- **GSAP** (scroll and pointer animation): set up in `app/components/gsap.js`. Its ticker drives Lenis, ScrollTrigger and the 3D scene in one loop.
  Used by `Week.js`, `Services.js`, `How.js`, `Run.js`, `Nav.js`, `BackToTop.js` and `Depth.js` (card tilt, magnetic buttons, pointer light and ring).
- **React Bits**: `app/components/react-bits/`. `SplitText` (headline), `SpotlightCard` (service cards), `MetallicPaint` (footer name).
  To add another: `npx shadcn@latest add @react-bits/<Name>-JS-CSS`, and check that it doesn't start its own Lenis.
- **three.js**: `app/components/stage/scene.js`, the turbine (168 blades, one per hour of the week) that becomes the week chart and the call waveform.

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
- `AIRTABLE_TABLE`: table name (default `Deals`)

Uses the Deals table in the AI Arbitrage Deal Flow Tracker base: `Company`, `Phone`, `Owner Name`, `Source`, `Angle`, `Status`, `Call Result`, `Call Attempts`.
