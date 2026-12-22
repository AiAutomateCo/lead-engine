// Turns an example call into a timed script, so any moment of it can be drawn from the clock alone.
const RING = 2.4;
const TEXTS = 2.6;

const minutes = (t) => {
  const [, h, m, ap] = t.match(/(\d+):(\d+) (AM|PM)/);
  return (h % 12) * 60 + +m + (ap === "PM" ? 720 : 0);
};

export function buildRun(type) {
  let t = RING;
  const lines = type.lines.map((l) => {
    const words = l.text.split(" ");
    const start = t + 0.35;
    let at = start;
    const times = words.map((w) => { const now = at; at += 0.1 + w.length * 0.016; return now; });
    t = at + 0.5;
    return { ...l, words, times, end: at };
  });
  const facts = Object.assign({}, ...type.lines.map((l) => l.sets || {}));
  facts.when = facts.when.replace("Tomorrow", "tomorrow");
  const [day, slot] = facts.when.replace(" drop-off", "").split(", ");
  const booked = lines.find((l) => l.sets?.when).end;
  const day_ = ["9:00 AM", "10:30 AM", "1:00 PM"].map((time) => ({ time, taken: true }));
  const slots = [...day_, { time: slot, taken: false }].sort((a, b) => minutes(a.time) - minutes(b.time));
  return {
    lines, facts, day, slot, slots, phone: type.phone,
    marks: [0, RING, booked, t], // when each of the four stages begins
    total: t + TEXTS,
  };
}

export function stateAt(run, t) {
  const { marks, lines } = run;
  const stage = t >= marks[3] ? 3 : t >= marks[2] ? 2 : t >= marks[1] ? 1 : 0;
  let line = lines.findIndex((l) => t < l.end + 0.5);
  if (line < 0) line = lines.length;
  if (stage === 0) line = 0;
  const now = lines[line];
  const words = now ? now.times.filter((at) => at <= t).length : 0;
  const voice = stage === 0 ? "ring" : now && words && t < now.end ? now.who : null;
  const texts = t < marks[3] + 0.3 ? 0 : t < marks[3] + 1.2 ? 1 : 2;
  return { stage, line, words, voice, texts, key: `${stage}|${line}|${words}|${voice}|${texts}` };
}
