// Times a video's scenes. Load it after voice.js (if there is a voiceover).
//
//   <section class="scene" data-lines="0-1">   on screen while voice lines 0 and 1 are spoken
//   <section class="scene" data-from="6" data-to="9.5">   or with fixed times, in seconds
//
// Inside a scene, write normal CSS animations: time 0 is when that scene starts.
// <p data-captions></p> anywhere shows the spoken line. For anything
// CSS can't do, set window.draw = (t) => {} and it runs on every frame with the time in seconds.

const voice = window.VOICE || [];
const scenes = [...document.querySelectorAll(".scene")].map((el) => {
  let from = Number(el.dataset.from || 0), to = Number(el.dataset.to || 0);
  if (el.dataset.lines) {
    const [a, b = a] = el.dataset.lines.split("-").map(Number);
    if (!voice[a] || !voice[b]) throw new Error(`A scene uses voice line ${el.dataset.lines}, but there are ${voice.length} lines`);
    from = a === 0 ? 0 : voice[a].start;
    to = voice[b + 1] ? voice[b + 1].start : voice[b].end + Number(el.dataset.hold || 1.5);
  }
  return { el, from, to };
});
window.DURATION ??= Math.max(0, ...scenes.map((s) => s.to));
window.SCENES = scenes.map(({ from, to }) => ({ from, to }));

const captions = document.querySelector("[data-captions]");
const animations = document.getAnimations().map((a) => {
  a.pause();
  const scene = scenes.find((s) => s.el.contains(a.effect.target));
  return { a, from: scene ? scene.from : 0 };
});

window.seek = (t) => {
  for (const s of scenes) s.el.classList.toggle("on", t >= s.from && (t < s.to || (s === scenes.at(-1) && t >= s.to)));
  for (const { a, from } of animations) a.currentTime = Math.max(0, t - from) * 1000;
  if (captions) captions.textContent = voice.find((l) => t >= l.start && t < l.end + .15)?.text ?? "";
  window.draw?.(t);
};
window.seek(0);

// Opened in a browser instead of the renderer: just play it.
if (!new URLSearchParams(location.search).has("render")) {
  const began = performance.now();
  (function play() { window.seek(((performance.now() - began) / 1000) % window.DURATION); requestAnimationFrame(play); })();
}
