# Marketing board

The director keeps this current. Newest first. No personal data, spend or results while the repository is public.

## Doing now

- **Hands full**, the practice run of the whole team: two ads, a video, an email, a page section, three posts, a call script and a test plan, all made and
  checked. Nothing is sent or live, and none of it has the owner's yes. The test would run February 15 to 28. Files: `campaigns/2027-01-hands-full/`

- **Five new reels about your phone**, made December 31 to replace the "what if" ones: Gary, Your phone can see you, Wedding, Mammoth, The line. Each has its own played music that
  follows the story, because the owner said the old song sounded like AI and an ad. Nothing is posted: each needs the owner's yes, with its caption. Files: `campaigns/2027-01-gary-reels/`

- **Five "what if" reels: taken down, on hold.** Posted to @aiautomateco December 30, deleted by the owner a day later (checked: the account has no posts). The owner said
  the captions weren't about our business. New captions are drafted in `campaigns/2027-01-what-if-reels/posts.md`. Show the owner the exact caption with each video, and
  don't post without a new yes. Our Instagram connection can post, but can't delete a post or change its caption.

- **Ten reels** for Instagram: five funny, five professional, made December 30. The owner said not to post them yet. Each needs its own yes.
  Eight end on one line and our name; two ask people to call the demo. Files: `campaigns/2027-01-ten-reels/`

- **Two basements**, winter campaign for HVAC shops: still ad, reel and one follow-up email made and reviewed.
  The reel was rebuilt in 3D with natural voices, then given a livelier narrator and music on December 25 (32 seconds). The still ad keeps the older flat drawing. Nothing is sent or live. Files: `campaigns/2026-12-two-basements/`

- **First test, now with videos**: the owner wants to run videos, not pictures (December 25). Hands full (15 seconds) against Two basements (32 seconds), January 11 to 24, in
  Reels and Stories. The picture tests are on hold. Nothing is live. Files: `tests/2027-01-videos.md`

## Waiting for the owner

- Before a reel runs as a paid ad: open the saved FreePD page in `studio/music/README.md`, check the song is listed as public domain, and keep a copy. Two minutes, in any browser
- **Everything matches now** (December 25): same voices, song, fonts, layout and ending in both reels, the four ads, two posts and two emails. The demo warning is on every
  piece with the number. Does it look and sound right?
- The new HVAC page, a draft at `/hvac-draft` (previews only; the live site returns a 404): a yes, or changes. The owner wanted the website's theme but its own look, with no
  ring, so the second version has a snowy night, an example call and a row of blue furnace flames. To go live, the reviewer checks it,
  then it replaces `/hvac`. That has to happen before January 11 or after the first test is read, because the page can't change while the test runs
- The most you'd pay for one lead. Not decided yet; look again once the first test has run. Without it, the budget watcher can't tell whether an ad is losing money
- A Google Business Profile link, if there is one, so customers have somewhere to leave a review
- The demo line works (the owner, December 24). Still to confirm: does it say early in the call that it's a demo? Every ad, post and call script waits on this
- First test: a yes or no to the two videos and the spend, by January 8. Then set it up in Ads Manager, or connect Meta's ads first
- The call list (`lib/callList.js`) is in this public repository, and our own rules say it shouldn't be
- Two basements: a yes or changes on the ad, reel and email. Before any go out: play the reel with sound, and give the name and mailing address for the email
- Make this GitHub repository private, so plans, budgets and results can be kept here. Check the Vercel plan first: on the free plan,
  a private repository only deploys commits written by the Vercel account's owner, so Claude's website commits wouldn't go live
- Meta Pixel ID, so the site can report sign-ups to Meta (without it, ads can't be judged or improved)
- Resend has no sending domain yet: add automateco.org in Resend and put the records it shows into the domain's DNS settings
- **Instagram is connected through Composio** (December 30, 2026): @aiautomateco, a business account. Claude can read it, and post to it after the owner's yes to each post. That login is separate from ads: Instagram still has to be linked to the Facebook page in the Instagram app
- **Meta is connected, but can't run ads from here yet** (checked December 25, 2026). It shows up in Claude as "Facebook MCP". Meta hasn't switched this on for our ad account:
  it says the rollout is gradual. Until it does, ads are set up by hand in Ads Manager. Look again before January 8
- Before any ad: a card on the ad account. The Facebook page is up, connected and finished (`facebook-page/page.md`)
- Every Meta action that creates, changes, turns on or deletes something asks first: `.claude/settings.json` lists them by name. If the connection is ever renamed, update that list
- A mailing address for marketing emails

## Next

- Before the first shop that uses Housecall Pro signs up: find out its plan, and try booking a test job through Housecall Pro's connection. It needs their Max plan
- Test the reel against a plain phone recording of someone calling the demo line. Bring the AI's voice in sooner than 9 seconds
- A cold night is the time to push Two basements. AHR Expo, the HVAC trade show, is in Chicago January 25 to 27
- Ad tracking on `/hvac` and the home page
- Have someone in the trade look at the Hands full picture for ten seconds: the blower and wires were drawn from general knowledge
- The live `/hvac` page's "Start my free pilot" button is hard to read where the light streak crosses the words, and a bit short for a thumb. Darken it
- A privacy policy page
- An optional "you can email me" box on both sign-up forms, so sign-ups can be emailed

## Done

- Both sign-up forms save which ad a person came from, as "ad: ..." in the Angle note. Live since December 24, with the owner's yes. Calendly bookings don't carry it
- First practice run of all eighteen specialists. It caught a money check that let one losing ad hide behind the others, and it's fixed
- Reply desk, budget watcher and review collector added, with a daily spend check and rules for asking for reviews
- Research team and numbers team added, with a playbook and a calculator that says when a winner is real
- Resend, Gmail and Airtable connected, and the approval rules checked against their tools

## What the owner likes

- Voices that sound like a person talking. The first reel "sounds too AI"
- Animation with real depth and light, not flat drawings that slide around

## What we've learned

It's in `playbook.md`, marked by how sure we are.
