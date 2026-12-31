# lead-engine

AutomateCo's website (AI receptionist and websites) and its sign-up form (Next.js on Vercel), plus AutomateCo's marketing team.

## The marketing team

Open this folder in Claude Code and say what you want, in plain words. You're talking to the marketing director, who runs a team of
eighteen: a research team that finds what's working, a numbers team that tests ads and guards the budget, the makers, a customer team that
answers people and collects reviews, and a final reviewer.

> Make three ads and a reel for HVAC shops before the next cold snap.

> Find out what gets HVAC owners to stop and watch, then plan a test.

> Who do I need to get back to today?

> Write a welcome email for people who sign up.

> Here are last week's ad results. What should I change?

Nothing is sent, posted or paid for until you say yes.

- `CLAUDE.md`: how the director works. `.claude/agents/`: the specialists, one file each. Edit them in plain English
- `marketing/brand.md`: the facts everyone uses (prices, offer, audience, voice). Keep this right and the work stays right
- `marketing/rules.md`: truth, approval, email, calls and ad rules
- `marketing/playbook.md`: what works, and how sure we are: proven by our own numbers, preferred in a comparison, or only seen elsewhere
- `marketing/research/`: what the research team found. `marketing/tests/`: the test plans
- `marketing/numbers/compare.py`: says which version won, or that it's too early to say. `spend.py`: says if the ad money is safe today
- `marketing/board.md`: what's being made and what's waiting for you
- `marketing/campaigns/`: the work, one folder per campaign
- `marketing/studio/`: the tools that make images, videos and voiceovers
- `marketing/team.json`: who's on the team and how work moves. Marketing OS and the panel (`marketing/team-app/`) read it
- `marketing/app/`: **Marketing OS**, the owner's official page: https://claude.ai/artifact/G1Y9jUTVTJcN3UN77RM9jx (private to the owner)
- `.claude/settings.json`: makes Claude Code ask you before it uses a tool that sends email or changes ads

## The website

- `app/components/HomePage.js`: the home page, shown by `app/page.js`. The demo line and the Contact us numbers are at the top
- `app/site.css`: its layout and styles. `app/black.css`: its colours (black, dark metallic blue, dark silver)
  Blue means the visitor; silver means AutomateCo
- `public/chicago*.webp`: the skyline (the `-lit` pictures have their brightness built in), a 3D render made from the City of Chicago's building footprints. Keep the credit in the footer (`app/page.js`): the city's data terms ask for it
- `app/site-url.js`: the main web address, used by the sitemap, robots.txt, share pictures and Google. `app/sitemap.js`: the pages Google should list
- `app/all-black/`: a version to look at with black as the main colour everywhere. Previews and locally only, like the silver one
- `app/purple/`: the home page in black and purple, to look at. Previews and locally only too
- Speed on phones: touch screens show the city as a plain picture and draw only the blades in 3D (`touch` and `flat` in `app/components/stage/scene.js`). The loop
  lowers its sharpness by itself when it can't keep up. Add `?fps` to the address on a real phone to see frames a second (`stage/fps.js`)
- `next.config.mjs`: lets phones keep the big background pictures for a day. A changed picture needs a new file name
- `app/silver/`: the earlier silver version with dark and light mode. It only shows on previews and locally; the live site returns a 404
- `app/components/Logo.js`: the logo (the Loop mark and lettering). `app/icon.svg` is the browser-tab version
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
- **three.js**: `app/components/stage/scene.js`, 168 metal blades, one per hour of the week, that make the week chart and the call waveform.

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
