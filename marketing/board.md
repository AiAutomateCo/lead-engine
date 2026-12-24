# Marketing board

The director keeps this current. Newest first. No personal data, spend or results while the repository is public.

## Doing now

- **Two basements**, winter campaign for HVAC shops: still ad, reel and one follow-up email made and reviewed.
  The reel was rebuilt in 3D with natural voices (37 seconds). The still ad keeps the older flat drawing. Nothing is sent or live. Files: `campaigns/2026-12-two-basements/`

- **First test**: which first line gets clicks, "two basements" or "answered the phone with your nose". Both ads and the plan are made.
  Would run January 11 to 24. Nothing is live. Files: `tests/2027-01-first-line.md`

## Waiting for the owner

- The most you'd pay for one lead. Without it, the budget watcher can't tell whether an ad is losing money
- A Google Business Profile link, if there is one, so customers have somewhere to leave a review
- First test: a yes or no to the two ads and the spend, by January 8. Then set it up in Ads Manager, or connect Meta's ads first
- The call list (`lib/callList.js`) is in this public repository, and our own rules say it shouldn't be
- Two basements: a yes or changes on the ad, reel and email. Before any go out: call the demo line as if your heat were
  really out and check it says early that it's a demo, play the reel with
  sound, and give the name and mailing address for the email
- Make this GitHub repository private, so plans, budgets and results can be kept here. Check the Vercel plan first: on the free plan,
  a private repository only deploys commits written by the Vercel account's owner, so Claude's website commits wouldn't go live
- Meta Pixel ID, so the site can report sign-ups to Meta (without it, ads can't be judged or improved)
- Resend has no sending domain yet: add automateco.org in Resend and put the records it shows into the domain's DNS settings
- Connect Meta's own ads connection in claude.ai, under Settings > Connectors, as a custom connector at https://mcp.facebook.com/ads.
  Name it "Meta Ads": the approval rules in `.claude/settings.json` go by that name
- A mailing address for marketing emails

## Next

- Test the reel against a plain phone recording of someone calling the demo line. Bring the AI's voice in sooner than 9 seconds
- A cold night is the time to push Two basements. AHR Expo, the HVAC trade show, is in Chicago January 25 to 27
- Ad tracking on `/hvac` and the home page, including which ad each lead came from. The first test needs the link tag saved with each sign-up
- A privacy policy page
- An optional "you can email me" box on both sign-up forms, so sign-ups can be emailed

## Done

- Reply desk, budget watcher and review collector added, with a daily spend check and rules for asking for reviews
- Research team and numbers team added, with a playbook and a calculator that says when a winner is real
- Resend, Gmail and Airtable connected, and the approval rules checked against their tools

## What the owner likes

- Voices that sound like a person talking. The first reel "sounds too AI"
- Animation with real depth and light, not flat drawings that slide around

## What we've learned

It's in `playbook.md`, marked by how sure we are.
