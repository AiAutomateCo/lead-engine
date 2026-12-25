// The parts every ad, post and video shares, so the words, the number and the look are the same everywhere. brand.css styles them.
//   <div data-part="header"></div>   logo and "For Chicago HVAC shops"
//   <div data-part="footer"></div>   what it does, the demo warning, the number, the offer. data-ask="..." changes the second line only
//   <div data-part="end"></div>      the last screen of every video
//   <div data-part="ring"></div>     inside .phone: a call coming in. A symbol, never answer buttons: ads can't show buttons that don't work
(() => {
  const NUMBER = "(708) 286-5133", OFFER = "Two weeks free. No contract, no card.", LOGO = `<img class="logo" src="/marketing/studio/logo.svg" alt="AutomateCo">`;
  const PARTS = {
    header: () => `${LOGO}<p class="who">For Chicago HVAC shops</p>`,
    footer: (d) => `<p class="line">Our AI answers, books the job and texts you.</p><p class="ask">${d.ask ?? "Call the demo, pretend your heat’s out. Nobody’s coming."}</p><p class="number">${NUMBER}</p><p class="free">${OFFER}</p>`,
    end: () => `${LOGO}<p class="who">For Chicago HVAC shops</p><h1>Call our AI demo.<br>Pretend your heat’s out.</h1><div class="number">${NUMBER}</div><p>Nobody’s coming, it’s a demo line.</p><p class="free">${OFFER}</p>`,
    ring: () => `<small>Incoming call</small><b>(312) 555-0147</b><svg class="buzz" viewBox="0 0 150 100"><path transform="translate(39 14) scale(3)" fill="#fff" stroke="none" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.3 1z"/><path class="w" d="M30 30a34 34 0 0 0 0 40M120 30a34 34 0 0 1 0 40"/><path class="w" opacity=".5" d="M14 19a52 52 0 0 0 0 62M136 19a52 52 0 0 1 0 62"/></svg>`,
  };
  document.querySelectorAll("[data-part]").forEach((el) => { el.innerHTML = PARTS[el.dataset.part](el.dataset); });

  const clamp = (v) => Math.min(1, Math.max(0, v));
  window.PARTS = {
    curly: (w) => w.replace(/'/g, "’"),
    // a caption's words arrive with the voice. els: one element per word, times: when each is said
    arrive: (els, times, t) => els.forEach((s, i) => { const u = clamp((t - times[i] + .07) / .22), k = 1 - (1 - u) ** 4; s.style.opacity = clamp(u * 2.2); s.style.transform = `translateY(${((1 - k) * 46).toFixed(1)}px) scale(${(.94 + .06 * k).toFixed(4)})`; s.style.filter = u < 1 ? `blur(${((1 - k) * 7).toFixed(1)}px)` : ""; }),
    // the last screen comes in the same way every time. at: the second it starts
    end: (t, at) => { const el = document.querySelector("[data-part=end]"), k = 1 - (1 - clamp((t - at - .16) / .28)) ** 3; el.style.visibility = k > .003 ? "visible" : "hidden"; el.style.opacity = k; el.style.transform = `scale(${(.965 + .035 * k).toFixed(4)})`; },
  };
})();
