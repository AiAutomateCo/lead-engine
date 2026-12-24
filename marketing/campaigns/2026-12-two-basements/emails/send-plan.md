# Send plan: setup-call

One personal email, sent once per person, by hand from the owner's Gmail. Never BCC or mail merge: the form's consent covers calls and texts, not email.

**Who:** HVAC shop owners who sent the "Have us call you" or free pilot form, gave an email, and haven't booked. No email: call them instead.

**When:** first batch Tuesday, January 5, 2027, around 7am Chicago time, before the day's jobs (our guess at a good hour, not tested). After that, the next weekday morning after someone signs up, if they haven't booked. The email doesn't replace the call the form promised.

**Before the first one**
1. Fill in [YOUR NAME] and [MAILING ADDRESS]. Don't send until there's a real address.
2. Open `setup-call.html` in a browser, select all, copy, paste into a new Gmail message. Copy the subject from `setup-call.txt`. If the button pastes badly, use the plain text instead.
3. Send it to yourself. Read it on your phone in light and dark mode, tap the button, check it lands on the calendar.

**Before each one**
- Not booked: look in Calendly.
- Not said no, by email, text or phone: look in Gmail and the Airtable row.
- Not already spoken to: if you have, write your own note instead.
- HVAC, and not "interested in: website" only. The form's answers and email are in the Angle column in Airtable.
- Put in their first name. Search the message for "[" so no placeholder goes out.

**After**
- They book or reply with a time: confirm it, and call when you said you would.
- They say no: mark the Airtable row and don't call, text or email again.
- No answer: no second email. Call them, as the form promised.

**Measure:** emails sent, calls booked (Calendly, plus times agreed by reply), replies, and "no"s. Main number: calls booked out of emails sent, one week after each send. Keep names and counts in Airtable, not in this repository.

**If it's ever sent through Resend (only to people who opted in to email):** swap `[FIRST NAME]` for `{{{contact.first_name|there}}}`, and the "Reply no" line for an unsubscribe link to `{{{RESEND_UNSUBSCRIBE_URL}}}`; also change the "you filled in the form" line to say how they opted in.
