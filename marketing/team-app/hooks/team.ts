// The panel reads marketing/team.json in the project, so changes to the team show up by themselves.
// This copy is used when that file isn't there.
export type Step = [string[][], string, string]
export type Person = { n: string; i: string; d: string; o?: string }
export type Team = { left: string[]; right: string[]; who: Record<string, Person>; jobs: Record<string, [string, Step[]]> }

export const TEAM = {
 "left": ["reviewer","#Research team","trends","adres","strategist","#Numbers team","tester","scorer","analyst","ads","budget"],
 "right": ["#Makers","copywriter","designer","video","email","web","social","#Customer team","outreach","replies","reviews"],
 "who": {
  "you": {"n":"You","i":"<circle cx=\"12\" cy=\"8\" r=\"3.7\"/><path d=\"M4.8 20c.6-4 3.3-6.1 7.2-6.1s6.6 2.1 7.2 6.1\"/>","d":"You say what you want and give the final yes. You only ever talk to the director."},
  "dir": {"n":"Director","i":"<g transform=\"translate(-1.5 -1) scale(.27)\" stroke-width=\"8\"><path d=\"M12 94L47 18Q54 3 61 18L86 74A11 11 0 0 1 66 83L59 68L34 68\"/><path d=\"M20 57L31 68L20 79L9 68Z\" fill=\"#10151d\" stroke-width=\"4\"/></g>","d":"The one you talk to. Picks the smallest team that can do the job well, hands out the work, looks at everything and sends weak work back.","o":"Finished work, and one question for you"},
  "strategist": {"n":"Strategist","i":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M16 8l-2.4 5.6L8 16l2.4-5.6z\" fill=\"currentColor\"/>","d":"Takes what the researchers found and decides who to target, the offer and the one message.","o":"The brief everyone works from"},
  "copywriter": {"n":"Copywriter","i":"<path d=\"M4 20l1.2-4.7L15.7 4.8a1.9 1.9 0 0 1 2.7 0l.8.8a1.9 1.9 0 0 1 0 2.7L8.7 18.8zM13.7 6.8l3.5 3.5\"/>","d":"Writes every word a customer reads or hears: ads, video scripts, pages, emails and captions.","o":"Headlines, ad text and scripts"},
  "designer": {"n":"Designer","i":"<rect x=\"3\" y=\"4.5\" width=\"18\" height=\"15\" rx=\"2\"/><circle cx=\"8.3\" cy=\"9.3\" r=\"1.6\"/><path d=\"M3.5 17l5.2-4.6 3.6 3.1 3.4-3.9 5 4.6\"/>","d":"Makes still ads, carousels and story images, and checks they read at phone size.","o":"Finished images"},
  "video": {"n":"Video producer","i":"<rect x=\"2.5\" y=\"7\" width=\"12.5\" height=\"10\" rx=\"2\"/><path d=\"M15 11l6-3.6v9.2L15 13z\" fill=\"currentColor\"/>","d":"Makes reels and video ads start to finish: voice, scenes, sound and captions. Can't film people, so writes you a shot list when a real clip is better.","o":"Finished videos"},
  "email": {"n":"Email marketer","i":"<rect x=\"3\" y=\"5.5\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M3.6 7l8.4 6.4L20.4 7\"/>","d":"Builds promotions, newsletters and follow-ups. Checks that everyone on the list agreed to get email.","o":"Ready-to-send emails and a send plan"},
  "web": {"n":"Web and search","i":"<rect x=\"3\" y=\"4.5\" width=\"18\" height=\"15\" rx=\"2\"/><path d=\"M3 9h18M6 6.8h.01M8.4 6.8h.01M13.9 15.7l2 1.8\"/><circle cx=\"12\" cy=\"13.8\" r=\"2.4\"/>","d":"Builds landing pages, forms and ad tracking, and helps people find you on Google.","o":"Working pages, tested on phone and desktop"},
  "social": {"n":"Social manager","i":"<path d=\"M4.5 4.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.500H12l-4.500 3.800V16.500h-3A1.500 1.500 0 0 1 3 15V6a1.500 1.500 0 0 1 1.500-1.500z\"/><path d=\"M12 13.700l-2.900-2.800a1.800 1.800 0 0 1 2.900-2.100 1.800 1.800 0 0 1 2.900 2.100z\" fill=\"currentColor\"/>","d":"Plans your unpaid Instagram and Facebook posts two weeks at a time, and drafts replies to comments.","o":"A two-week calendar with captions"},
  "ads": {"n":"Ads manager","i":"<path d=\"M3.500 10v4H7l9 4.500v-13L7 10zM7.500 14.200l1.200 5H11l-1-3.700M19 9.300a4.200 4.200 0 0 1 0 5.400\"/>","d":"Plans your paid Facebook and Instagram ads: who sees them, the budget, what to test, and what to stop.","o":"An ads plan with every setting"},
  "outreach": {"n":"Outreach","i":"<path d=\"M6.300 3.800l2.800-.3 1.700 4-2 1.700a12 12 0 0 0 6 6l1.700-2 4 1.700-.3 2.800a2 2 0 0 1-2 1.800A16 16 0 0 1 4.500 5.800a2 2 0 0 1 1.800-2z\"/>","d":"Writes call scripts, answers to objections, and personal texts and emails to shops. A person makes every call.","o":"Scripts and messages, ready to use"},
  "analyst": {"n":"Analyst","i":"<path d=\"M3.500 20h17\"/><rect x=\"5\" y=\"12\" width=\"3.400\" height=\"5.500\" fill=\"currentColor\"/><rect x=\"10.300\" y=\"8\" width=\"3.400\" height=\"9.500\" fill=\"currentColor\"/><rect x=\"15.600\" y=\"4\" width=\"3.400\" height=\"13.500\" fill=\"currentColor\"/>","d":"Reads the real numbers: which version won, what each lead cost, and who became a customer.","o":"What won, or \"too early to say\""},
  "reviewer": {"n":"Reviewer","i":"<circle cx=\"10.500\" cy=\"10.500\" r=\"6.800\"/><path d=\"M15.600 15.600l5 5M7.600 10.700l2.100 2.100 3.700-4.100\"/>","d":"Tries to find what's wrong before customers do: facts, law, ad rules and quality. Can't change the work, only judge it.","o":"A verdict, with a list of must-fixes"},
  "out": {"n":"Customers","i":"<circle cx=\"9\" cy=\"8.700\" r=\"3.200\"/><path d=\"M3 18.700c.4-3.400 2.700-5.200 6-5.200s5.600 1.800 6 5.200M17.700 13.600c1.900.4 3.100 1.800 3.400 4.100\"/><path d=\"M15.200 6.300a2.700 2.700 0 1 1 .9 4.900\"/>","d":"The people your marketing reaches: on Instagram and Facebook, in their inbox, on your website and on the phone."},
  "trends": {"n":"Trend scout","i":"<path d=\"M3 17l6-6 4 4 8-8M15 7h6v6\"/>","d":"Finds what's getting attention right now on Instagram, TikTok, YouTube and in the trades, and how our version would go.","o":"Five ideas at most, ranked, with links"},
  "adres": {"n":"Ad researcher","i":"<path d=\"M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\" fill=\"currentColor\"/>","d":"Looks at which ads and offers others keep paying for, and what published numbers say works.","o":"Five lessons at most, and how sure we are"},
  "tester": {"n":"Test lead","i":"<path d=\"M9 3h6M10 3v6L4.600 18.400A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.400-2.600L14 9V3\"/><path d=\"M7.700 14.500h8.600L18.700 19H5.300z\" fill=\"currentColor\"/>","d":"Turns ideas into fair tests: versions that differ in one thing, the number that decides, and the day we read it.","o":"A test plan"},
  "scorer": {"n":"Scorekeeper","i":"<path d=\"M12 4v16M7.500 20h9M5 7h14\"/><path d=\"M5 7l-2.600 6a2.700 2.700 0 0 0 5.200 0zM19 7l-2.600 6a2.700 2.700 0 0 0 5.200 0z\" fill=\"currentColor\"/>","d":"Compares versions side by side before they cost money, without knowing who made them, and drops the weak ones.","o":"A ranking, and the best mix to make"},
  "replies": {"n":"Reply desk","i":"<path d=\"M4 5h16v11H11l-4.500 4v-4H4z\"/><path d=\"M12.500 7.800L9 10.500l3.500 2.700v-1.700c1.800 0 2.900.5 3.700 1.500-.2-2.200-1.500-3.500-3.700-3.600z\" fill=\"currentColor\"/>","d":"Gets back to everyone who contacts you: sign-ups, comments, messages and demo callers. Follows up until they say yes or no.","o":"A list of who to answer, with the reply written"},
  "budget": {"n":"Budget watcher","i":"<path d=\"M12 3l7.500 3v5.500c0 4.600-3.100 8-7.500 9.500-4.400-1.500-7.500-4.900-7.500-9.500V6z\"/><path d=\"M14.600 9.300c-.5-.8-1.400-1.200-2.600-1.200-1.500 0-2.500.7-2.500 1.800 0 2.600 5.200 1.300 5.200 4 0 1.200-1.100 1.900-2.700 1.900-1.300 0-2.300-.5-2.800-1.400M12 6.800v10.400\"/>","d":"Checks ad spending every day ads run. Says when money is going too fast, being wasted or not bringing leads.","o":"Keep, look or pause, and why"},
  "reviews": {"n":"Review collector","i":"<path fill=\"currentColor\" d=\"M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z\"/>","d":"Asks every customer for an honest review, and turns the best stories into testimonials, with their permission.","o":"Real reviews and approved quotes"}
 },
 "jobs": {
  "campaign": ["Full campaign", [
   [[["you","dir"]],"your idea","You say what you want, in your own words."],
   [[["dir","trends"],["dir","adres"]],"the job","Two people look at once: what's getting attention now, and which ads others keep paying for."],
   [[["trends","strategist"],["adres","strategist"]],"what they found","The strategist turns it into who to target, the offer and the one message."],
   [[["strategist","copywriter"]],"the brief","The copywriter writes a few versions that are clearly different, plus the script, the email and the page."],
   [[["copywriter","designer"],["copywriter","video"],["copywriter","email"],["copywriter","web"]],"the words","Four people build at the same time: the still ad, the reel, the email and the page."],
   [[["designer","scorer"],["video","scorer"],["email","dir"],["web","dir"]],"finished pieces","The scorekeeper compares the ads and videos side by side and drops the weak ones. The email and the page go to the director."],
   [[["scorer","dir"]],"the strongest","The director looks at everything that's left. Weak work goes back with a note."],
   [[["dir","reviewer"],["reviewer","dir"]],"check it","The reviewer opens the real files and looks for mistakes. The director gets every must-fix sorted before you see it."],
   [[["dir","you"]],"finished pieces","You see the real thing, not a description, and get one question to answer."],
   [[["you","dir"],["dir","out"]],"your yes","Only after your yes does the director send it or post it."],
   [[["out","replies"],["out","budget"]],"what comes back","The reply desk gets back to everyone who answers. The budget watcher checks the ad money every day."],
   [[["out","analyst"],["analyst","strategist"]],"real numbers","The analyst sees what worked. What won goes in the playbook, so the next campaign starts from it."]
  ]],
  "test": ["Find what works", [
   [[["you","dir"]],"your goal","Something like \"find out what gets HVAC owners to call\"."],
   [[["dir","trends"],["dir","adres"]],"the job","The trend scout looks at what's getting attention. The ad researcher looks at what others keep paying for."],
   [[["trends","strategist"],["adres","strategist"]],"what they found","The strategist picks the few ideas worth betting on."],
   [[["strategist","tester"]],"the best bets","The test lead plans a fair test: versions that differ in one thing, and the one number that decides."],
   [[["tester","copywriter"],["tester","designer"],["tester","video"]],"what to make","They make two to four versions. Everything else stays the same."],
   [[["copywriter","scorer"],["designer","scorer"],["video","scorer"]],"the versions","The scorekeeper compares them two at a time, without knowing who made what. Weak ones stop here, before they cost money."],
   [[["scorer","dir"]],"the finalists","The director looks at the ranking and the reasons behind it."],
   [[["dir","reviewer"],["reviewer","dir"]],"check it","The reviewer opens the real files and looks for mistakes. The director gets every must-fix sorted before you see it."],
   [[["dir","you"]],"the finalists","You see each finalist and what the test would cost."],
   [[["you","dir"],["dir","out"]],"your yes","They run against each other: same kind of people, same budget, same days."],
   [[["out","analyst"]],"real numbers","A calculator says winner, tie or too early, so a lucky day never picks our ads."],
   [[["analyst","dir"],["dir","copywriter"],["dir","designer"],["dir","video"]],"what won","The winner goes in the playbook. Everyone starts from it next time."]
  ]],
  "reel": ["Reel", [
   [[["you","dir"]],"your idea","Something like \"make a reel for HVAC shops\"."],
   [[["dir","trends"]],"the job","The trend scout finds the openings and formats that are working now."],
   [[["trends","copywriter"]],"what's working","The copywriter plans what's said and what's on screen, with two or three different openings."],
   [[["copywriter","scorer"],["scorer","video"]],"the best opening","The scorekeeper picks the strongest opening. The video producer records the voice, builds the scenes and times the captions."],
   [[["video","dir"]],"finished video","The director looks through it and sends it back if it's weak."],
   [[["dir","reviewer"],["reviewer","dir"]],"check it","The reviewer opens the real files and looks for mistakes. The director gets every must-fix sorted before you see it."],
   [[["dir","you"]],"finished video","You play it with the sound on and say yes, or what to change."],
   [[["you","dir"],["dir","out"]],"your yes","Only then does it go on Instagram and Facebook."]
  ]],
  "ads": ["Paid ads", [
   [[["you","dir"]],"your idea","You say what you want more of, and what you could spend."],
   [[["dir","tester"],["dir","ads"],["dir","web"]],"the job","One plans what to compare, one plans who sees the ads and the budget, and one makes sure each lead shows which ad it came from."],
   [[["dir","copywriter"]],"the job","The copywriter writes a few ads that are clearly different from each other."],
   [[["copywriter","designer"],["copywriter","video"]],"the words","The designer makes the still ads while the video producer makes the video ones."],
   [[["designer","scorer"],["video","scorer"]],"every version","The scorekeeper compares them side by side and drops the weak ones."],
   [[["scorer","ads"]],"the strongest","The ads manager puts every image, headline, button and link into one plan."],
   [[["ads","budget"]],"the ads plan","The budget watcher sets the most it can spend, the day it ends, and what would make us stop it."],
   [[["budget","dir"]],"plan and limits","The director checks the plan and what the money buys."],
   [[["dir","reviewer"],["reviewer","dir"]],"check it","The reviewer opens the real files and looks for mistakes. The director gets every must-fix sorted before you see it."],
   [[["dir","you"]],"ads and budget","You see each ad, the limit and the stop rule, and say yes to all of it at once."],
   [[["you","dir"],["dir","out"]],"your yes","New campaigns are set up paused. Nothing spends until you say so."],
   [[["out","budget"],["budget","dir"]],"today's spend","Checked every day the ads run: keep, look or pause. Pausing is your call, unless you already said yes to the stop rule."],
   [[["out","analyst"],["analyst","ads"]],"results","The analyst works out the cost per lead. The ads manager says what to keep, stop or change."]
  ]],
  "email": ["Email", [
   [[["you","dir"]],"your idea","Something like \"remind people who signed up to book a call\"."],
   [[["dir","copywriter"]],"the job","The copywriter writes the subject line, the email and one button."],
   [[["copywriter","email"]],"the words","The email marketer builds it, plans when it goes, and checks that everyone on the list agreed to get email."],
   [[["email","dir"]],"finished email","The director opens it the way a customer would."],
   [[["dir","reviewer"],["reviewer","dir"]],"check it","The reviewer opens the real files and looks for mistakes. The director gets every must-fix sorted before you see it."],
   [[["dir","you"]],"the email","You see it first, with a plan to send you a test before anyone else."],
   [[["you","dir"],["dir","out"]],"your yes","Only then does the director send it to the list, through Resend."]
  ]],
  "social": ["Social posts", [
   [[["you","dir"]],"your idea","Something like \"plan our next two weeks of posts\"."],
   [[["dir","trends"]],"the job","The trend scout finds what's getting attention this week."],
   [[["trends","social"]],"what's working","The social manager plans two weeks of posts around it. At most one in four tries to sell."],
   [[["social","designer"],["social","video"]],"what to make","The plan says who makes each picture and each clip."],
   [[["designer","social"],["video","social"]],"finished visuals","The finished pictures and clips go with their captions."],
   [[["social","dir"]],"the calendar","The director checks the two weeks as a whole."],
   [[["dir","reviewer"],["reviewer","dir"]],"check it","The reviewer opens the real files and looks for mistakes. The director gets every must-fix sorted before you see it."],
   [[["dir","you"]],"the calendar","You see every post before it goes up."],
   [[["you","dir"],["dir","out"]],"your yes","Only the posts you said yes to go up."],
   [[["out","replies"]],"comments and messages","The reply desk writes an answer to each one, starting with the people closest to buying."],
   [[["out","analyst"],["analyst","social"]],"what people watched","The analyst shows which posts held attention, and the next two weeks have more of those."]
  ]],
  "calls": ["Calling shops", [
   [[["you","dir"]],"your idea","Something like \"I want to call ten HVAC shops this week\"."],
   [[["dir","outreach"]],"the job","Outreach writes the call script, answers to \"I already have someone\", and short personal messages."],
   [[["outreach","dir"]],"call scripts","The director reads them the way a busy shop owner would hear them."],
   [[["dir","reviewer"],["reviewer","dir"]],"check it","The reviewer opens the real files and looks for mistakes. The director gets every must-fix sorted before you see it."],
   [[["dir","you"]],"call scripts","You get the script and the messages, ready to use with your call list."],
   [[["you","out"]],"you call","You or someone on your side makes every call and sends every text. AI never cold-calls anyone."],
   [[["out","replies"]],"who's interested","Anyone who shows interest goes to the reply desk, with a next step and a date."]
  ]],
  "replies": ["Answer people", [
   [[["out","replies"]],"they reach out","Someone signs up, comments, sends a message or calls the demo line."],
   [[["replies","dir"]],"who to answer","People closest to buying come first. Each one has a reply written and a next step."],
   [[["dir","you"]],"today's list","You see who's waiting and exactly what to say."],
   [[["you","out"]],"you answer","You make the call, or say yes and the reply goes out."],
   [[["out","replies"],["replies","out"]],"follow-up","Up to four follow-ups, each with a new reason, until they say yes or no. \"Stop\" ends it for good."],
   [[["replies","reviews"]],"a new customer","After their first job is booked, every customer gets asked how it went."]
  ]],
  "reviews": ["Get reviews", [
   [[["dir","reviews"]],"the job","A customer has had their first job booked, or their two free weeks are nearly up."],
   [[["reviews","dir"]],"what to ask","Every customer gets the same words, happy or not. Nothing is offered for a review: Google bans it."],
   [[["dir","reviewer"],["reviewer","dir"]],"check it","The reviewer opens the real files and looks for mistakes. The director gets every must-fix sorted before you see it."],
   [[["dir","you"]],"what to ask","You see the message and who it's for."],
   [[["you","dir"],["dir","out"]],"your yes","Then it goes out, with one reminder at most."],
   [[["out","reviews"]],"what they said","For an ad, they say yes in writing to the exact words, their name and any picture. Bad feedback goes straight to you."],
   [[["reviews","dir"],["dir","copywriter"],["dir","video"]],"real proof","The approved words go into new ads and videos."]
  ]],
  "page": ["Landing page", [
   [[["you","dir"]],"your idea","Something like \"I need a page for plumbers\"."],
   [[["dir","copywriter"]],"the job","The copywriter writes the page: one promise, one thing to do."],
   [[["copywriter","web"]],"the words","Web and search builds it, then tests it on a phone and a desktop."],
   [[["web","dir"]],"finished page","The director opens it at both sizes."],
   [[["dir","reviewer"],["reviewer","dir"]],"check it","The reviewer opens the real files and looks for mistakes. The director gets every must-fix sorted before you see it."],
   [[["dir","you"]],"finished page","You see the page before anyone else can."],
   [[["you","dir"],["dir","out"]],"your yes","Only then does it go live on automateco.org."]
  ]],
  "results": ["Results", [
   [[["you","dir"]],"\"is it working?\"","You ask how things are going."],
   [[["dir","analyst"]],"the job","The analyst gets the question and looks for the real numbers."],
   [[["out","analyst"]],"the numbers","Customers, booked calls and leads count most. Views and likes only help explain them."],
   [[["analyst","dir"]],"one-page report","What happened, why, how sure we are, and what to do next."],
   [[["dir","you"]],"the report","You get the plain answer, good or bad."],
   [[["dir","strategist"],["dir","tester"]],"lessons","What we learned goes in the playbook and sets the next test."]
  ]]
 }
} as unknown as Team
