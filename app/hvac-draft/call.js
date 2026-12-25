// The example call on the HVAC ad page, in the shape of components/calls.js. It isn't in the home page's list of trades.
// The names are made up and the number uses the reserved 555-01xx range.
export const NO_HEAT = {
  id: "hvac", label: "HVAC", name: "Maple Heating", phone: "(312) 555-0147",
  lines: [
    { who: "ai", text: "Thanks for calling {biz}. We're closed, but I can get you booked. What's going on?" },
    { who: "caller", text: "The furnace quit and the house is freezing.", sets: { needs: "Furnace out, house is cold" } },
    { who: "ai", text: "Sorry to hear that. Do you smell any gas?" },
    { who: "caller", text: "No, it just stopped.", sets: { note: "No gas smell" } },
    { who: "ai", text: "Okay. The first opening is 7:30 tomorrow morning. Want it?" },
    { who: "caller", text: "Yes please. It's Nina Cole.", sets: { from: "Nina Cole", when: "Tomorrow, 7:30 AM" } },
    { who: "ai", text: "You're booked for 7:30, Nina. If you smell gas before then, leave the house and call 911." },
  ],
};
