# First test: which first line gets HVAC people to click

**Replaced on December 25, 2026** by the [video test](2027-01-videos.md): the owner wants to run videos, not pictures. The pictures stay as a backup.

Planned December 24, 2026. Nothing is running. The lines and how they compared: [`2027-01-first-line-versions.md`](2027-01-first-line-versions.md).

**What it can tell us:** whether one line gets about twice the clicks of the other, among people in heating and plumbing. **What it can't:** which line
wins customers. Owners alone are too few. The test needs 4,632 people, and the six Chicago counties have about 7,000 plumbing, heating and cooling
businesses of any size (Census 2023: [with staff](https://www.census.gov/programs-surveys/cbp/data/datasets.html),
[without](https://www.census.gov/data/datasets/2023/econ/nonemployer-statistics/2023-ns.html)). Judging by sign-ups would take 47,016 people, if 1 in 1,000 signs up.

| | |
| --- | --- |
| **Differs** | Only the big line on the picture. Same drawing, text, offer, button, page and demo number |
| **Versions** | Two: **B** "You can't be in two basements at once." and **C** "Ever answered the phone with your nose?" A third needs 10,791 people. D waits: it only speaks to owners who buy Google's ads, and most people here won't |
| **Who sees it** | People in heating, cooling and plumbing around Chicago, workers as well as owners, split evenly by Meta's A/B test tool |
| **Meta goal** | Reach, not clicks or page views: for those, [Meta can show ads beyond the people we pick](https://developers.facebook.com/documentation/ads-commerce/marketing-api/audiences/reference/advantage-targeting), such as homeowners. Reach may bring fewer clicks than our 1% guess |
| **Decides** | People who clicked through to our page, out of people who saw the ad (Meta's "unique outbound CTR") |
| **People needed** | 2,316 for each version, to tell 1% from 2%. The 1% is a guess: we have no numbers yet |
| **Runs** | Monday January 11 to Sunday January 24. [Meta says](https://www.facebook.com/business/ads/ab-testing-advanced) two weeks to 30 days |
| **Read** | Tuesday January 26, once, with `compare.py`. On January 18, check only how many people were reached. Under 1,150 each: ask the owner about running to February 7 and reading February 9 |

**We expect** B to win, because the picture says the same thing. C may stop more people. We're not sure.

- **C wins:** it goes on the ads, and in the playbook as "proven for clicks", not customers.
- **C loses:** keep B and drop the joke.
- **Tie, or too early to say (likely):** keep B, don't rerun these two, and test something bigger: the reel against a plain phone recording.

**Ready by January 8**

- The owner's yes to the ad, the spending limit and the stop rule, agreed with `budget-watcher` and set in Meta too
- Done: C's picture, `campaigns/2026-12-two-basements/ad-c.png`. It's `ad.html` with only the big line changed
- Someone calls (708) 286-5133 as if their heat were really out, and hears early that it's a demo and nobody is coming. If they don't, fix that first: the
  test runs in Chicago's coldest weeks, and a real family could call
- A tag on each link (`?utm_content=b`) that the form saves with a sign-up. Live since December 24, 2026. Before the start, check that a real tagged sign-up shows "ad: b" in Airtable
- In Ads Manager: the audience set as a hard limit, not a suggestion. If Meta won't allow that, don't start
- Also there: Meta's text and picture changes off, feeds only (a square crop cuts the number off), no other ad to the same people, and an estimated audience of
  10,000 or more (our rule of thumb). If it's smaller, don't start

**Text to paste, the same for both ads**

> You're on a job and a no-heat call comes in. Our AI answers it in your shop's name and books the job.
>
> Then it texts you the details. It only picks up when you can't, and you keep your number.
>
> Hear it before you decide: call (708) 286-5133 and pretend your heat's out. It's a demo, so nobody's coming.
>
> Two weeks free. No contract, no card.

Headline: Two weeks free for Chicago HVAC shops. Button: Learn more. Link: `https://www.automateco.org/hvac?utm_content=b`, or `=c` for the other ad.

**Demo calls don't count here.** Both versions show one number, so a call can't be matched to a line. Note the daily total only.

**Free version, any time.** A person, never an AI, phones shops on the call list. Every other call opens with B's idea, the rest with D's, and we mark
who agreed to hear the demo. Telling 20% from 40% takes 79 conversations each and the list has 20 shops, so it shows how owners react, not which line
wins. Ask each one if they pay for Google's Local Services Ads: that says if D is worth an ad. Two unpaid posts would tell us less: different days, and
we don't know that any owners follow us.
