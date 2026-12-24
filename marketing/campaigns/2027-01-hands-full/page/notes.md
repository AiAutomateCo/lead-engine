# Landing page section: hands full (a draft, not live)

**Where it goes:** on `/hvac`, right under the blue strip and above the calculator, so people who tapped the ad see its line and picture first thing after
the top. To add it: copy the two files to `app/hvac/`, `hands-full.jpg` to `public/`, and put `<HandsFull picture="/hands-full.jpg" />` there.

**Which ad did they come from?** Each ad's link gets a tag, `?utm_content=hands-a` or `hands-c`. The form doesn't save it yet. The fix is a few
lines in three files: `app/hvac/LeadForm.js` reads the tag, `app/api/lead/route.js` checks it, `lib/airtable.js` adds "ad: hands-a" to the lead's Angle note.
No new Airtable column, and nothing personal in the link. Calls to the demo line still can't be matched to an ad.

**Why it waits:** the January test sends both ads to this page, so the page can't change until that's read (January 26, or February 9). The February test
needs it unchanged too, until March 2 or 16. So it goes live before February 15 or after that test, with the winning line as its heading.
**Heading:** it stays line A, because C and A were too close to call in the comparison. The February test's winner becomes the heading.
