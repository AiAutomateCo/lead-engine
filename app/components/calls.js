// Example calls for the demo. Each line can fill in part of the text message ("sets").
// Names are made up and the numbers use the reserved 555-01xx range.

export const TYPES = [
  {
    id: "home", label: "Home services", name: "Maple Plumbing", phone: "(312) 555-0142",
    site: { head: "Plumbing repairs, booked in one call.", act: "Book a repair", items: ["Leaks", "Water heaters", "Drains"] },
    lines: [
      { who: "ai", text: "Thanks for calling {biz}. The office is closed, but I can get you booked. What's going on?" },
      { who: "caller", text: "My water heater is leaking all over the basement floor.", sets: { needs: "Water heater leaking in the basement" } },
      { who: "ai", text: "Let's slow that down. Can you reach the shutoff valve on top of the tank?" },
      { who: "caller", text: "Yes, okay, it's off now.", sets: { note: "Water is shut off" } },
      { who: "ai", text: "Good. I have 7:30 tomorrow morning open. Who should we ask for?" },
      { who: "caller", text: "7:30 is great. It's Dana Ruiz.", sets: { from: "Dana Ruiz", when: "Tomorrow, 7:30 AM" } },
      { who: "ai", text: "You're booked for 7:30, Dana. See you in the morning." },
    ],
  },
  {
    id: "dental", label: "Dental office", name: "Maple Dental", phone: "(312) 555-0117",
    site: { head: "A dentist the whole family can see.", act: "Book a visit", items: ["Checkups", "Emergencies", "Whitening"] },
    lines: [
      { who: "ai", text: "Thanks for calling {biz}. We're closed right now, but I can help. What's going on?" },
      { who: "caller", text: "I chipped a tooth at dinner and it's starting to ache.", sets: { needs: "Chipped tooth, starting to ache" } },
      { who: "ai", text: "I'm sorry to hear that. Any swelling, or bleeding that won't stop?" },
      { who: "caller", text: "No, it's just sore.", sets: { note: "No swelling or bleeding" } },
      { who: "ai", text: "Okay. The first opening tomorrow is 8:20. Would you like it?" },
      { who: "caller", text: "Yes please. It's Marcus Bell.", sets: { from: "Marcus Bell", when: "Tomorrow, 8:20 AM" } },
      { who: "ai", text: "You're booked for 8:20, Marcus. We'll see you then." },
    ],
  },
  {
    id: "law", label: "Law firm", name: "Maple Law", phone: "(312) 555-0163",
    site: { head: "Straight answers about your case.", act: "Book a consultation", items: ["Tenants", "Family", "Contracts"] },
    lines: [
      { who: "ai", text: "Thanks for calling {biz}. The office is closed, but I can set up a consultation. What's it about?" },
      { who: "caller", text: "My landlord is keeping my deposit and won't call me back.", sets: { needs: "Landlord withholding a deposit" } },
      { who: "ai", text: "I understand. Do you have a copy of the lease?" },
      { who: "caller", text: "I do, and photos from when I moved out.", sets: { note: "Has the lease and move-out photos" } },
      { who: "ai", text: "That will help. There's a consultation open Thursday at 2. Does that work?" },
      { who: "caller", text: "Thursday works. Priya Shah.", sets: { from: "Priya Shah", when: "Thursday, 2:00 PM" } },
      { who: "ai", text: "You're booked for Thursday at 2, Priya. Please bring the lease." },
    ],
  },
  {
    id: "salon", label: "Salon or spa", name: "Maple Salon", phone: "(312) 555-0128",
    site: { head: "Cut, color and a quiet hour.", act: "Book a chair", items: ["Cuts", "Color", "Treatments"] },
    lines: [
      { who: "ai", text: "Thanks for calling {biz}. We're closed for the night, but I can book you in. What would you like?" },
      { who: "caller", text: "A cut and color, before Saturday if you can.", sets: { needs: "Cut and color, before Saturday" } },
      { who: "ai", text: "I can do that. Is your hair colored now?" },
      { who: "caller", text: "Just some old highlights.", sets: { note: "Has older highlights" } },
      { who: "ai", text: "Got it. Friday at 11 is open, and it runs about two and a half hours." },
      { who: "caller", text: "Perfect. It's Jo Kim.", sets: { from: "Jo Kim", when: "Friday, 11:00 AM" } },
      { who: "ai", text: "You're booked for Friday at 11, Jo. See you then." },
    ],
  },
  {
    id: "auto", label: "Auto shop", name: "Maple Auto", phone: "(312) 555-0185",
    site: { head: "Brakes, oil and a clear estimate.", act: "Book a drop-off", items: ["Brakes", "Oil change", "Diagnostics"] },
    lines: [
      { who: "ai", text: "Thanks for calling {biz}. The shop is closed, but I can get your car in. What's it doing?" },
      { who: "caller", text: "The brakes started grinding on the way home.", sets: { needs: "Brakes grinding" } },
      { who: "ai", text: "Best not to drive it far. What's the make and year?" },
      { who: "caller", text: "It's a 2019 Civic.", sets: { note: "2019 Honda Civic" } },
      { who: "ai", text: "Thanks. You can drop it off tomorrow at 8. Want that spot?" },
      { who: "caller", text: "Yes. Name's Sam Ortiz.", sets: { from: "Sam Ortiz", when: "Tomorrow, 8:00 AM drop-off" } },
      { who: "ai", text: "You're booked for 8, Sam. Drive safe." },
    ],
  },
  {
    id: "other", label: "Something else", name: "your business", phone: "(312) 555-0109",
    site: { head: "What you do, and how to book it.", act: "Book a time", items: ["Service one", "Service two", "Service three"] },
    lines: [
      { who: "ai", text: "Thanks for calling {biz}. We're closed right now, but I can help. What do you need?" },
      { who: "caller", text: "I'd like to set up a first appointment.", sets: { needs: "First appointment" } },
      { who: "ai", text: "Happy to. Is there anything we should know before you come in?" },
      { who: "caller", text: "Just that mornings are easier for me.", sets: { note: "Prefers mornings" } },
      { who: "ai", text: "Then how about Wednesday at 9:30?" },
      { who: "caller", text: "That's good. It's Alex Moreau.", sets: { from: "Alex Moreau", when: "Wednesday, 9:30 AM" } },
      { who: "ai", text: "You're booked for Wednesday at 9:30, Alex. See you then." },
    ],
  },
];
