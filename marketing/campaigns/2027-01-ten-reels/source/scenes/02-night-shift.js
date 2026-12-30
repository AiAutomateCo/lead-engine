import { T, THREE, scene, prop, phone, card, box, air, surface, lamp, camera, hook, captions, start, buzzing, ease, clamp, mix, $ } from "../kit.js";
// A shop camera at night. One fixed high view that jumps forward, the way those clips do. The new guy moves only when nobody sees it.
air("machine_shop_01", .5); surface("concrete_floor_worn_001", 5, 5, 3, { at: [0, -.62, 0], color: "#9aa0a8" }); surface("dark_brick_wall", 5, 3, 3.4, { at: [0, .6, -.62], tilt: [0, 0, 0], color: "#a5abb5" }); surface("wooden_planks", 1.5, .8, 1.3, { at: [0, .001, -.12] }); box(1.5, .04, .8, { at: [0, -.021, -.12], color: "#4a3d33", rough: .9 });
lamp({ at: [.5, 1.7, .9], to: [0, 0, -.1], power: 9, color: "#dfe8ff", angle: .7 });
const duck = prop("rubber_duck_toy", { at: [.17, 0, -.24], size: .85, tint: [1.05, 1.3, .5] }), p = phone({ at: [-.17, 0, -.05], turn: .25, lean: -.2, glow: 1.1 }); prop("potted_plant_04", { at: [-.32, 0, -.34] }); prop("metal_toolbox", { at: [.42, .05, -.36], turn: Math.PI - .4, size: 1.05 }); prop("cardboard_box_01", { at: [-.62, 0, -.32], turn: .4, size: .8 });
const el = document.createElement("div"); el.innerHTML = `<canvas id="grain" width="270" height="480"></canvas><div id="lines"></div><div id="bar"></div><div id="cam"></div><div id="rec"></div>`; $("#shade").after(el);
const css = document.createElement("style"); css.textContent = `#grain,#lines{position:absolute;inset:0;width:100%;height:100%}#grain{opacity:.2;mix-blend-mode:screen}#lines{background:repeating-linear-gradient(transparent 0 4px,rgba(0,0,0,.26) 4px 7px)}#bar{position:absolute;left:0;right:0;height:150px;background:rgba(255,255,255,.07)}#cam,#rec{position:absolute;top:73%;font:600 40px/1 ui-monospace,"DejaVu Sans Mono",monospace;color:#e9f0f4;text-shadow:0 2px 6px #000}#cam{left:6%}#rec{right:15%}`; document.head.append(css);
const G = $("#grain").getContext("2d"), C = T.cuts, stamps = [[2, 13, 7], [2, 13, 41], [2, 14, 20], [2, 15, 2], [2, 15, 4]];
// where he is after each jump: x, z, turn, size of the view
const him = [[.17, -.24, 0], [.17, -.24, -1.0], [-.03, -.16, -.95], [-.02, .3, -.02], [.17, -.24, 0]];
hook("Our shop camera caught the <em>new guy</em> at 2 AM.", C[0] - .05); captions(); $("#tag .say").textContent = "Our AI works nights.";
start((t) => {
  const n = C.filter((c) => t >= c).length, [x, z, turn] = him[n], from = n ? C[n - 1] : 0, k = buzzing(t); duck.position.set(x, 0, z); duck.rotation.y = turn; duck.rotation.z = n === 4 ? .05 * Math.exp(-(t - from) * 3) * Math.sin((t - from) * 14) : 0;
  p.position.set(...(n === 4 ? [-.13, .006, .1] : [-.17, 0, -.05])); p.tilt.rotation.x = n === 4 ? Math.PI / 2 - .02 : -.2; n < 3 ? p.show("ring", t, { k }) : p.show("off", t); p.rattle(t, n < 3 ? k : 0, 1.2);
  camera.fov = 36; camera.position.set(.3, .74, 1.24); camera.updateProjectionMatrix(); camera.lookAt(.005, .13, -.08); camera.rotateZ(-.035);
  const burst = Math.min(...C.map((c) => Math.abs(t - c - .03))) < .085 ? 1 : 0, f = Math.round(t * 30), d = G.createImageData(270, 480); let s = f * 7919 + 13; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s & 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } G.putImageData(d, 0, 0); $("#grain").style.opacity = burst ? .8 : .17;
  const [h, m, q] = stamps[n], sec = q + Math.floor(t - from), two = (v) => String(v).padStart(2, "0"); $("#cam").textContent = `CAM 2  ${two(h)}:${two(m)}:${two(sec)}`; $("#rec").textContent = f % 30 < 18 ? "● REC" : "";
  $("#bar").style.top = `${(t * 23) % 120 - 10}%`; window.LOOKS = `grayscale(.92) contrast(1.3) brightness(.84)${burst ? " blur(3px)" : ""}`;
});
