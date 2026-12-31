// The four services. Used by the Services section and the menu.
export const SERVICES = [
  {
    id: "addons", cta: "Ask about follow-up", name: "Follow-up automation", price: "From $100", per: "", short: "Reviews, past customers, chat",
    text: "Asks your customers for Google reviews, invites past customers back, and answers questions on your website.",
    note: "Past-customer campaigns are $100 per booked job.",
  },
  {
    id: "textback", cta: "Try it free for two weeks", name: "Missed-call text-back", price: "$250", per: "a month", short: "Every missed call gets a text",
    text: "Every missed call gets a text within seconds, from your own number. You pick up the conversation when you're free.",
  },
  {
    id: "receptionist", cta: "Try it free for two weeks", name: "AI receptionist", price: "$450", per: "a month", short: "Answers, books, and texts you",
    text: "It answers after hours and whenever you're busy. It picks up in your company's name, works from your prices and open slots, books the appointment, and texts you the details.",
    note: "Includes missed-call text-back.",
  },
  {
    id: "website", cta: "Get a website quote", name: "Websites", price: "Quoted", per: "on your call", short: "Built to get people calling",
    text: "A site built to get people to call or book. Try a look, with your business name on it.",
  },
];

export const STACKED = "(min-width: 961px) and (min-height: 720px)"; // when the plates overlap as a deck

// Where to scroll for one service. Stacked plates are sticky, so their place is worked out from the list.
export function serviceTop(id) {
  const li = document.getElementById(id);
  if (!window.matchMedia(STACKED).matches) return li.getBoundingClientRect().top + window.scrollY - 84;
  const i = SERVICES.findIndex((s) => s.id === id);
  const list = li.parentElement;
  const gap = parseFloat(getComputedStyle(list).rowGap);
  return list.getBoundingClientRect().top + window.scrollY + i * (li.offsetHeight + gap) - (104 + i * 14);
}
