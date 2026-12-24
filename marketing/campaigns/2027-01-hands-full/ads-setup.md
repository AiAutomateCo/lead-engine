# Setting up the two ads by hand
Practice run, written December 24, 2026. Nothing is set up. Follows the [test plan](../../tests/2027-02-hands-full.md). Use the two lines the scorekeeper picks; not picked yet.
We had no ad account to look at, so screen names are from memory and may differ. **(?)** marks the ones we're least sure of. If one isn't there, stop and ask.

**Have ready:** the Facebook page, Instagram account and ad account (we don't have these names yet), and both finished pictures, 1080x1350.

## 1. Campaign screen
1. Press **Create**. Goal: **Awareness**. If asked, choose manual setup, not a ready-made one.
2. Name: `2027-02-hands-full`. Special ad categories: none.
3. Campaign budget: **off**, so each version gets the same money. Sharing budget between ad sets: **off** (?).
4. Spending limit for the campaign: the limit the owner agrees.

## 2. Ad set screen (one for each version)
1. Name: `finalist-1`. Performance goal: **Maximize reach of ads**. Not clicks or page views: [for those, Meta can go past the people we pick](https://developers.facebook.com/documentation/ads-commerce/marketing-api/audiences/reference/advantage-targeting).
2. Budget: **Lifetime**, half of the limit the owner agrees.
3. Start: Monday, February 15, 2027, 12:00 AM. End: Sunday, February 28, 2027, 11:59 PM. Chicago time. Always set the end.
4. Audience: copy January's exactly. Leave Advantage+ audience and choose the original options, or tick the box that limits reach to your choices (?). **It must be a hard limit. If Meta only offers a suggestion, stop.**
   - Place: remove "United States". Add the counties Cook, DuPage, Kane, Lake, McHenry and Will, Illinois. Age: 18 to 65+.
   - Detailed targeting: jobs and trades in heating, cooling and plumbing (?). Not homeowner interests. "Advantage detailed targeting": **off**.
   - Estimated audience under 10,000: stop.
5. Placements: **Manual**. Tick only **Facebook Feed** and **Instagram Feed**. Other crops can cut off the phone number.

## 3. Ad screen
1. Pick the page and Instagram account. Format: **Single image**. Upload that version's picture; keep it 4:5, no crop.
2. Main text, headline and button: copy section 2 of [words.md](words.md), the same for both. Headline: "Keep working. Our AI gets the phone." Button: **Learn more**.
3. Website link: the one for that line. Leave the separate "URL parameters" box empty.

| Line on the picture | Link |
| --- | --- |
| **A** Both hands in a furnace. Guess what's ringing. | `https://www.automateco.org/hvac?utm_source=meta&utm_medium=paid&utm_campaign=2027-02-hands-full&utm_content=hands-a` |
| **B** Could be your next job. Or the next shop's. | the same, ending `hands-b` |
| **C** Let it ring. Finish the furnace. | the same, ending `hands-c` |

4. **Switch off:** every Advantage+ creative change (text, picture, music, added links), multi-advertiser ads, and any call or message add-on (?).
5. Duplicate the whole ad set. Name it `finalist-2`. Change only the picture and the end of the link.

## 4. Make it a fair split
Tick both ad sets, press **A/B test** and choose creative (?). Same dates ([Meta allows 1 to 30 days](https://www.facebook.com/business/help/290009911394576)). "End early if a winner is found": **off** (?). Ignore the winner Meta names; we read clicks ourselves on March 2.

## Stop before Publish
Switch the campaign to **off** and leave it as a draft. `budget-watcher` must first have settled, with the owner's yes: the total limit, the end date, and a stop rule that stops **both** versions together (stopping one spoils the test). Everything under "Ready by February 12" in the test plan must be done too.
