# Second test: which Hands full line gets HVAC people to click

**On hold since December 25, 2026:** the owner wants videos, not pictures. The next test comes out of the [January videos](2027-01-videos.md).

Planned December 24, 2026, as a practice run. Nothing is running. It comes after the [January test](2027-01-first-line.md) and copies its setup, so
only what's new is here. Campaign: [Hands full](../campaigns/2027-01-hands-full/brief.md).

**The two finalists** are the best two of the campaign's lines A, B and C, picked by the scorekeeper before launch. **Finalist 1** is the one it puts first.
Finalist 1 = line C, "Let it ring. Finish the furnace." Finalist 2 = line A, "Both hands in a furnace. Guess what's ringing." Too close to call
between them; B lost to both. (Compared December 24, 2026, together with Two basements, which tied C and narrowly beat A.) **The director's decision:** Two basements stays out, because
people will have seen it in January and it has another picture, so we couldn't tell what won. C against A differs only in the line.

**What it can tell us:** whether one line gets about twice the clicks of the other. **What it can't:** which one wins customers, or whether Hands full beats
Two basements. Those ads ran in different weeks, so don't compare their clicks.

| | |
| --- | --- |
| **Differs** | Only the big line on the picture |
| **Stays the same** | Picture, text, headline, offer, button, demo number, page, days and budget |
| **Who sees it** | The same people as in January, split evenly by Meta's A/B test tool, with the same goal (reach). Some will have seen the January ad. That's fair to both finalists, but may mean fewer clicks for both |
| **Decides** | People who clicked through to our page, out of people who saw the ad (Meta's "unique outbound CTR") |
| **People needed** | 2,316 for each version, 4,632 in all, to tell 1% from 2%. Both numbers are guesses. To tell 1% from 1.5% takes 7,747 each, more than we expect to reach |
| **Runs** | Monday February 15 to Sunday February 28 |
| **Read** | Tuesday March 2, once, with `compare.py`. On February 22, check only that both ads reach about the same number of people. Don't look at clicks |

**If January needed its extra two weeks,** this one will too. Decide before the start: run to March 14 and read once, on March 16.

**We expect** no clear winner. The two lines share a picture, so the gap is probably small. The strategist and the test lead expect A, because it says
what the picture shows. The scorekeeper leans to C, because its next line pays it off. If one line really gets half again as many clicks, this test would name it fewer than 4 times in 10.

- **Finalist 1 wins:** it goes on the still ad and the draft `/hvac` section, and in the playbook as "proven for clicks", not customers.
- **Finalist 2 wins:** the same for Finalist 2. Note in the playbook that the scorekeeper's order was wrong here.
- **Tie, or too early to say (likely):** keep Finalist 1, don't add days or rerun it, and test something bigger: this still against the Hands full video.

**Ready by February 12**

- January is read and its ads are off. If January was a tie, the director chooses first: this test, or the bigger one January's plan names. They need the
  same people, so they can't run together. We'd run the bigger one
- The size, worked out again with January's real click rate (it stays in `marketing/private/`). At 0.5% it takes 4,671 each. If that's more people than
  January showed we can reach, don't start
- The two finished pictures, laid over each other to check that only the line changed. If a line changes after this, compare again
- One text for both ads. January's fits this picture too
- New link tags, `?utm_content=hands-a` and `hands-c`. January's `b` and `c` are different lines
- No other ad to these people, the Hands full video included. The live `/hvac` page doesn't change until the read
- The owner's yes to these two ads, with a new spending limit and stop rule
- January's checks done again: the demo line, the audience as a hard limit, Meta's own changes off, feeds only
