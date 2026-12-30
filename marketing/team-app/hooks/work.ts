import type { Work } from './os'

/** A copy of `marketing/work.json` from December 30, 2026, for when that file is missing. */
export const WORK = {
 "pieces": [
  {
   "id": "hands",
   "kind": "reel",
   "name": "Hands full",
   "line": "Both hands in a furnace. Guess what's ringing.",
   "status": "done",
   "secs": 15,
   "use": "Paid ad"
  },
  {
   "id": "basements",
   "kind": "reel",
   "name": "Two basements",
   "line": "You can't be in two basements at once.",
   "status": "done",
   "secs": 32,
   "use": "Paid ad"
  },
  {
   "id": "hands-post",
   "kind": "reel",
   "name": "Hands full, no phone number",
   "line": "The same scene, cut shorter for a free post.",
   "status": "yes",
   "secs": 10,
   "use": "Free post",
   "posts": "2027-01-13"
  },
  {
   "id": "dare",
   "kind": "post",
   "name": "The dare",
   "line": "Call our AI and act like your worst customer.",
   "status": "yes",
   "posts": "2027-01-09"
  },
  {
   "id": "five",
   "kind": "post",
   "name": "Five ways to answer",
   "line": "Both hands in a furnace and the phone's ringing.",
   "status": "yes",
   "posts": "2027-01-27"
  },
  {
   "id": "facebook",
   "kind": "profile",
   "name": "Your Facebook page",
   "line": "Up since December 25.",
   "status": "live"
  },
  {
   "id": "ad-a",
   "kind": "ad",
   "name": "Hands full, line A",
   "line": "Both hands in a furnace. Guess what's ringing.",
   "status": "hold"
  },
  {
   "id": "ad-c",
   "kind": "ad",
   "name": "Hands full, line C",
   "line": "Let it ring. Finish the furnace.",
   "status": "hold"
  },
  {
   "id": "ad-b1",
   "kind": "ad",
   "name": "Two basements",
   "line": "You can't be in two basements at once.",
   "status": "hold"
  },
  {
   "id": "ad-b2",
   "kind": "ad",
   "name": "Two basements, the nose",
   "line": "Ever answered the phone with your nose?",
   "status": "hold"
  },
  {
   "id": "mail-hands",
   "kind": "email",
   "name": "Both hands in a furnace. Phone's ringing.",
   "line": "For people who agreed to get email from us.",
   "status": "stuck"
  },
  {
   "id": "mail-setup",
   "kind": "email",
   "name": "Your two free weeks: pick a time to set up",
   "line": "For one shop at a time, after they sign up. You send it from your own Gmail.",
   "status": "stuck"
  },
  {
   "id": "web-home",
   "kind": "page",
   "name": "Home page",
   "line": "automateco.org",
   "status": "live"
  },
  {
   "id": "web-hvac",
   "kind": "page",
   "name": "HVAC page",
   "line": "Where the ads will send people.",
   "status": "live"
  },
  {
   "id": "web-draft",
   "kind": "page",
   "name": "New HVAC page",
   "line": "To replace the one that's live now.",
   "status": "yes"
  }
 ],
 "ads": {
  "dates": [
   [
    "2027-01-08",
    "Last day to decide"
   ],
   [
    "2027-01-11",
    "Ads start"
   ],
   [
    "2027-01-24",
    "Ads end"
   ],
   [
    "2027-01-26",
    "We read who won"
   ]
  ],
  "ready": [
   [
    "Both videos made",
    "",
    true
   ],
   [
    "Facebook page up and connected",
    "",
    true
   ],
   [
    "Meta ad account active",
    "",
    true
   ],
   [
    "Say yes to the two videos",
    "",
    true
   ],
   [
    "Say yes to the money",
    "You",
    false
   ],
   [
    "Call (708) 286-5133 as if your heat's out. It should say early that it's a demo",
    "You",
    false
   ],
   [
    "Check the song's license page",
    "You",
    false
   ],
   [
    "Add a card to the ad account",
    "You",
    false
   ],
   [
    "Link Instagram to the Facebook page, in the Instagram app",
    "You",
    false
   ]
  ]
 },
 "waiting": [
  [
   "Link Instagram to the Facebook page, before the ads start",
   "ads"
  ],
  [
   "Say yes or no to the ad money, by January 8",
   "ads"
  ],
  [
   "Look at the new HVAC page. It has to go live before January 11, or wait until the ads are done",
   "page"
  ],
  [
   "Give a mailing address, so marketing emails can go out",
   "email"
  ]
 ]
} as unknown as Work
