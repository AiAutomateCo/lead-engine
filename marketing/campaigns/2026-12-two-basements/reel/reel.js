// Draws one frame of the reel at time t. Same t, same picture, every time.
const W = 1080, H = 1920, FPS = 24, T = window.T, $ = (s) => document.querySelector(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
const spring = (u) => (u <= 0 ? 0 : 1 - Math.exp(-7 * u) * Math.cos(9 * u));
const flick = (t, k) => Math.sin(t * 17.3 + k * 2.1) * .5 + Math.sin(t * 29.7 + k * 5.3) * .3 + Math.sin(t * 47.1 + k) * .2;

// ---------- pictures
const DOLLY = 126, pad = (n) => String(n).padStart(4, "0"), pics = {};
const want = ["A_work", "A_fire", "A_moon", "A_phoneA", "A_near", "C_moon", "C_phoneB", "C_near", "B_work", "B_fire", "B_moon", "B_near", "D_moon", "D_phoneB", "D_near", "Z_work", "Z_fire", "Z_moon", "Z_fireB", "Z_lampB", "Z_near", "Z_alpha"].map((n) => [n, `reel/layers/${n}.jpg`]);
want.push(["wide", "reel/layers/wide.webp"]);
for (let i = 0; i < DOLLY; i++) want.push([`d${i}`, `reel/dolly/${pad(i)}.webp`]);
const loaded = Promise.all(want.map(async ([n, src]) => { const im = new Image(); im.src = src; try { await im.decode(); pics[n] = im; } catch { console.warn("no picture", src); } }));

// ---------- light and lens, on the graphics card
const gl = $("#gl").getContext("webgl2", { preserveDrawingBuffer: true, antialias: false });
const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; out vec4 o;
uniform sampler2D a0, a1, a2, a3, a4, nearMap, alphaMap, pic; uniform float w[5], frame, near0, skyOn, vig; uniform int mode; uniform vec3 move, tint; uniform vec2 picSize, shake; uniform vec4 box; uniform float zoom, drop, room; uniform vec2 zoomAt; uniform float flat_;
const mat3 IN = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
const mat3 OUT = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
vec3 agx(vec3 v) {
  v = clamp(log2(max(IN * v, vec3(1e-10))), -12.47393, 4.026069); vec3 x = (v + 12.47393) / 16.5, x2 = x * x, x4 = x2 * x2;
  vec3 y = 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232;
  float l = dot(y, vec3(.2126, .7152, .0722)); y = pow(max(y, 0.), vec3(1.25)); y = l + 1.25 * (y - l); return clamp(OUT * y, 0., 1.);
}
vec3 lin(sampler2D s, vec2 q) { return pow(texture(s, q).rgb, vec3(2.2)); }
float hash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 sky(vec2 q) { float g = pow(clamp(q.y / .5, 0., 1.), 1.6); return mix(vec3(.0035, .0075, .021), vec3(.016, .026, .058), g) + vec3(.022, .012, .006) * pow(g, 4.); }
vec4 cubic(vec2 q) {                                   // a sharper enlargement than the default
  vec2 s = q * picSize, c = floor(s - .5) + .5, f = s - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2;
  vec2 p0 = (c - 1.) / picSize, p3 = (c + 2.) / picSize, p12 = (c + w2 / w12) / picSize; vec4 r = vec4(0.);
  r += texture(pic, vec2(p0.x, p0.y)) * w0.x * w0.y + texture(pic, vec2(p12.x, p0.y)) * w12.x * w0.y + texture(pic, vec2(p3.x, p0.y)) * w3.x * w0.y;
  r += texture(pic, vec2(p0.x, p12.y)) * w0.x * w12.y + texture(pic, vec2(p12.x, p12.y)) * w12.x * w12.y + texture(pic, vec2(p3.x, p12.y)) * w3.x * w12.y;
  r += texture(pic, vec2(p0.x, p3.y)) * w0.x * w3.y + texture(pic, vec2(p12.x, p3.y)) * w12.x * w3.y + texture(pic, vec2(p3.x, p3.y)) * w3.x * w3.y; return clamp(r, 0., 1.);
}
void main() {
  vec2 q = vec2(gl_FragCoord.x / 1080., 1. - gl_FragCoord.y / 1920.); vec3 c;
  if (mode == 0) {                                     // light layers, with near things moving more than far ones
    vec2 s = q; for (int i = 0; i < 5; i++) { float n = flat_ > 0. ? near0 : texture(nearMap, s).r * 2.5; s = .5 + (q - vec2(0., drop) - .5 - move.xy * (n - near0)) / (1. + move.z * n); }
    vec2 e = smoothstep(box.xy - .012, box.xy, s) * smoothstep(box.zw + .012, box.zw, s); s -= shake * e.x * e.y;
    c = lin(a0, s) * w[0] + lin(a1, s) * w[1] + lin(a2, s) * w[2] + lin(a3, s) * w[3] + lin(a4, s) * w[4] * (skyOn > 0. ? mix(1., room, smoothstep(.555, .565, s.y)) : 1.);
    if (skyOn > 0.) c += sky(q) * (1. - texture(alphaMap, s).r);
    c = agx(c);
  } else { vec2 s = zoomAt + (q - zoomAt) / zoom; vec4 t = cubic(s); c = mix(agx(sky(q)), t.rgb, t.a); }
  vec2 v = (q - .5) * vec2(.9, 1.); c *= 1. - vig * smoothstep(.12, .62, dot(v, v) * 1.7);
  float g = hash(vec3(gl_FragCoord.xy, frame)) + hash(vec3(gl_FragCoord.yx + 7., frame + 3.)) - 1.; c += g * .011 * (1. - .6 * dot(c, vec3(.333)));
  o = vec4(c * tint, 1.);
}`;
const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
const U = (n) => gl.getUniformLocation(prog, n), tex = {};
const texture = (im, t = gl.createTexture()) => {
  gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
};
const black = document.createElement("canvas"); black.width = black.height = 2;
const bind = (unit, name, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t ?? tex.black); gl.uniform1i(U(name), unit); };
const SHOTS = {
  A: { near0: 1 / .56, quad: [[.20624, .85381], [.54066, .85262], [.54653, .4541], [.20679, .45297]] },
  C: { near0: 1 / .56, quad: [[.20233, .88592], [.54402, .88451], [.55007, .47774], [.20282, .47671]] },
  B: { near0: .45 }, D: { near0: .45, quad: [[.14075, .35427], [.23822, .35349], [.22921, .22975], [.12969, .23129]] },
  Z: { near0: .066 },
};
for (const s of Object.values(SHOTS)) if (s.quad) s.quad = s.quad.map(([x, y]) => [x, 1 - y]);
let picTex;
function common(frame, vig, light) { gl.uniform1f(U("frame"), frame); gl.uniform1f(U("vig"), vig); gl.uniform3f(U("tint"), light, light, light); }
function lit(shot, weights, move, frame, { shake = [0, 0], vig = .5, light = 1, room = 1 } = {}) {
  const s = SHOTS[shot], names = Object.keys(weights); common(frame, vig, light); gl.uniform1i(U("mode"), 0);
  for (let i = 0; i < 5; i++) bind(i, `a${i}`, tex[`${shot}_${names[i]}`]);
  gl.uniform1fv(U("w"), [0, 1, 2, 3, 4].map((i) => (names[i] ? weights[names[i]] * (window.LAYERS[`${shot}_${names[i]}`] ?? 0) : 0)));
  bind(5, "nearMap", tex[`${shot}_near`]); bind(6, "alphaMap", tex[`${shot}_alpha`]); bind(7, "pic"); gl.uniform1f(U("skyOn"), shot === "Z" ? 1 : 0); gl.uniform1f(U("near0"), s.near0); gl.uniform1f(U("drop"), shot === "Z" ? .032 : 0); gl.uniform1f(U("room"), room); gl.uniform1f(U("flat_"), "BDZ".includes(shot) ? 1 : 0); gl.uniform3fv(U("move"), move); gl.uniform2fv(U("shake"), shake);
  const q = s.quad; gl.uniform4fv(U("box"), q ? [q[0][0] - .012, q[0][1] - .008, q[2][0] + .012, q[3][1] + .008] : [2, 2, 2, 2]); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function still(name, frame, { zoom = 1, at = [.5, .5], vig = .5, light = 1 } = {}) {
  const im = pics[name]; if (!im) { gl.clearColor(.1, 0, .1, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
  common(frame, vig, light); gl.uniform1i(U("mode"), 1); picTex = texture(im, picTex); for (let i = 0; i < 7; i++) bind(i, ["a0", "a1", "a2", "a3", "a4", "nearMap", "alphaMap"][i]); bind(7, "pic", picTex); gl.uniform2f(U("picSize"), im.naturalWidth, im.naturalHeight); gl.uniform1f(U("zoom"), zoom); gl.uniform2fv(U("zoomAt"), at); gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ---------- phone screens, pinned to the glass
const PW = 390, PH = 830;
function pin(el, shot, move, shake = [0, 0], light = 1) {
  const s = SHOTS[shot], n = s.phone ?? s.near0, k = 1 + move[2] * n, p = s.quad.map(([x, y]) => [(.5 + (x + shake[0] - .5) * k + move[0] * (n - s.near0)) * W, (.5 + (y + shake[1] - .5) * k + move[1] * (n - s.near0)) * H]);
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [(x1 - x0 + g * x1) / PW, (y1 - y0 + g * y1) / PW, 0, g / PW, (x3 - x0 + h * x3) / PH, (y3 - y0 + h * y3) / PH, 0, h / PH, 0, 0, 1, 0, x0, y0, 0, 1];
  el.style.transform = `matrix3d(${m.map((v) => v.toFixed(8)).join()})`; el.style.visibility = "visible"; el.style.filter = `brightness(${light.toFixed(3)})`;
}

// ---------- words
const BR = { "You can't be in two basements at once.": 3 };
const say = (el, line, t, { all = false, tag = "" } = {}) => {
  const key = line.start + tag; if (el.dataset.key !== key) {
    el.dataset.key = key; el.className = `cap ${line.who}`; const br = BR[line.words.map((w) => w[1]).join(" ")];
    el.innerHTML = (tag ? `<b class="tag">${tag}</b>` : "") + line.words.map(([, w], i) => `<span>${w}</span>${i === br ? "<br>" : " "}`).join("");
  }
  el.querySelectorAll("span").forEach((s, i) => { const u = clamp((t - line.words[i][0] + .06) / .16), k = 1 - (1 - u) ** 3; s.style.opacity = all ? 1 : k; s.style.transform = all ? "" : `translateY(${((1 - k) * 18).toFixed(1)}px)`; });
};

// ---------- snow, in the same space as the 3D camera
const HOME = [1.85, -14.9, 1.95], BX = 3.7;
const cam = (t) => [HOME[0] - 1.75 * ease(t, 0, 1) + .08 * ease(t, .8, 2.6) + BX * ease(t, 2.3, 3.75), HOME[1] + 10.7 * ease(t, 0, 1.15) + .55 * ease(t, .7, 2.7) - .15 * ease(t, 2.3, 3) + .6 * ease(t, 3.1, 5.9), HOME[2] - .33 * ease(t, 0, 1.1) - .12 * ease(t, 3.1, 5.9)];
const sn = $("#snow").getContext("2d"), rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const flakes = Array.from({ length: 1500 }, () => ({ x: rnd() * 18 - 7, y: -14.6 + rnd() * 14.2, z: rnd() * 9, v: .55 + rnd() * .5, s: .009 + rnd() * .014, p: rnd() * 6.28 }));
function snow(t, at, was, { amount = 1, ground = 1e9, calm = 0 } = {}) {
  const f = H / 2 / (18 / 40), pr = (k, c, tt) => { const z = 2.35 + ((k.z - k.v * tt) % 9 + 9) % 9, x = k.x + .22 * Math.sin(tt * .9 + k.p) + .12 * tt, d = k.y - c[1]; return d < .5 ? null : [W / 2 + (((x + 7) % 18) - 7 - c[0]) * f / d, H / 2 - (z - c[2]) * f / d, d]; };
  sn.lineCap = "round";
  for (const k of flakes) {
    const b = pr(k, at, t), a = pr(k, was, t - .02); if (!a || !b || b[0] < -60 || b[0] > W + 60 || b[1] < -60 || b[1] > H + 60) continue;
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 260) continue;
    const r = Math.max(1.3, k.s * f / b[2]), low = clamp((ground - b[1]) / 90), o = amount * low * (calm && b[1] > H * .13 && b[1] < H * .35 ? .22 : 1); if (o <= 0) continue;
    if (r > 6) { const R = Math.min(r * 1.8, 46), g = sn.createRadialGradient(b[0], b[1], 0, b[0], b[1], R); g.addColorStop(0, `rgba(205,222,255,${.26 * o})`); g.addColorStop(.45, `rgba(205,222,255,${.13 * o})`); g.addColorStop(1, "rgba(205,222,255,0)"); sn.fillStyle = g; sn.fillRect(b[0] - R, b[1] - R, 2 * R, 2 * R); continue; }
    sn.strokeStyle = `rgba(222,233,255,${(o * mix(.78, .4, clamp((r - 1.3) / 5))).toFixed(3)})`; sn.lineWidth = r * 2; sn.beginPath(); sn.moveTo(a[0], a[1]); sn.lineTo(b[0] + .01, b[1]); sn.stroke();
  }
}

// ---------- the film
const wave = $(".wave"); wave.innerHTML = "<i></i>".repeat(17); const bars = [...wave.children];
const digits = "(708) 286-5133"; $("#num").innerHTML = [...digits].map((d) => (d === " " ? `<span class="gap"></span>` : `<span>${d}</span>`)).join(""); const numEls = [...$("#num").children];
const show = (el, on, o = 1) => { el.style.visibility = on ? "visible" : "hidden"; el.style.opacity = o; };
const lineAt = (t) => T.lines.find((l, i) => t >= l.start - .08 && t < Math.max(l.end + .12, Math.min(l.end + .7, (T.lines[i + 1]?.start ?? 1e9) - .08)));
const buzzing = (t) => (t > T.ring + .03 && t < T.ring + .58) || (t > T.ring + 1.28 && t < T.ring + 1.83);
function callScreen(shot, m, t, ai, f) {
  pin($("#call"), shot, m, [0, 0], .94); const s = Math.max(0, Math.floor(t - T.pickup));
  $("#clock").textContent = t < T.pickup ? "Calling" + ".".repeat(1 + Math.floor((t - T.call) * 3) % 3) : `0:${String(s).padStart(2, "0")}`;
      const lv = T.level[f] ?? 0, live = t >= T.pickup; bars.forEach((b, i) => { const q = 1 - Math.abs(i - 8) / 9; b.style.height = `${(8 + (live ? 170 * lv * (.25 + .75 * q) * (.55 + .45 * Math.abs(Math.sin(t * 13 + i * 1.7 + 2 * Math.sin(i * 3.1 + t * 5)))) : 0)).toFixed(1)}px`; b.style.background = ai ? "linear-gradient(#e3e8ee,#8b96a6)" : "linear-gradient(#8fb4ff,#3a78f7)"; b.style.opacity = live ? 1 : .35; });
}
const CUTS = [T.ring, T.call, T.cold0, T.cold1, T.flames, T.yes, T.text, T.end], shot = (t) => CUTS.filter((c) => t >= c - 1e-6).length;
const PART = window.PART ?? [0, T.stop];   // source/render.sh draws the video in four parts at once
window.DURATION = PART[1] - PART[0];

function draw(t) {
  const f = Math.round(t * FPS), cap = $("#cap"), l = lineAt(t); for (const p of document.querySelectorAll(".phone")) p.style.visibility = "hidden";
  sn.clearRect(0, 0, W, H); show($("#head"), t < T.dolly + .75, 1 - ease(t, T.dolly, T.dolly + .5)); show($("#end"), t >= T.end); show($("#eg"), t >= T.ring && t < T.end); cap.style.opacity = 1; let place = "55.5%", size = 58, top = 0; const high = () => { place = "19.5%"; size = 66; top = 1; };
  if (t < T.ring) {                                                     // one night, two basements, one move
    const u = t - T.dolly, i = clamp(Math.round(u * FPS), 0, DOLLY - 1); u < .02 ? still("wide", f) : still(`d${i}`, f); snow(t, cam(Math.max(0, u)), cam(Math.max(0, u - .02)), { ground: mix(H * .47, H * 2, ease(u, .1, .8)) });
    if (t < T.dolly + .75) say($("#head"), T.lines[0], t, { all: true }); $("#head").style.transform = `scale(${1 + .3 * ease(t, T.dolly, T.dolly + .8)})`; place = "29%"; size = 64;
  } else if (t < T.call || (t >= T.text && t < T.end)) {                // his phone, on the stool
    const ringing = t < T.call, t0 = ringing ? T.ring : T.text, u = t - t0, m = ringing ? [-.012 + .010 * u, .002, .010 * u] : [.012 - .006 * u, .001, .004 + .006 * u];
    const b = ringing && buzzing(t) ? 1 : (!ringing && t > T.ding && t < T.ding + .22 ? .7 : 0), sh = [b * (f % 2 ? .0019 : -.0019), b * (f % 3 ? .0004 : -.0005)];
    const on = ringing ? 1 : ease(t, T.ding, T.ding + .16), pulse = ringing ? .9 + .1 * Math.cos((t - T.ring) * 5) : on;
    lit("A", { work: .82, fire: 2.2 * (1 + .16 * flick(t, 1)), moon: .8, phoneA: .30 * pulse }, m, f, { shake: sh });
    if (ringing) { pin($("#ring"), "A", m, sh, .92 + .06 * pulse); const h = $("#ring .halo"), k = (u % .9) / .9; h.style.transform = `scale(${1 + .55 * k})`; h.style.opacity = (1 - k) * .9; }
    else if (on > .01) { pin($("#lock"), "A", m, sh, on * .95); const k = spring((t - T.ding - .06) * 1.7), n = $("#lock .note"); n.style.transform = `translateY(${((1 - k) * -90).toFixed(1)}px) scale(${mix(.86, 1, k).toFixed(4)})`; n.style.opacity = clamp((t - T.ding - .04) / .1); }
  } else if (t < T.end) {
    const ai = l && l.who === "ai";
    if (t >= T.flames && t < T.yes) {                                    // he hasn't had to stop working
      const u = t - T.flames; lit("B", { work: 1.05, fire: 1.7 * (1 + .14 * flick(t, 1)), moon: .8 }, [0, 0, .02 + .055 * u], f); high();
    } else if (t >= T.cold0 && t < T.cold1) {                            // her furnace, dead
      const u = t - T.cold0, m = [0, 0, .02 + .06 * u]; lit("D", { moon: 1.5, phoneB: .5 }, m, f); callScreen("D", m, t, ai, f); high();
    }
    else {                                                               // her phone, in the cold
      const late = t >= T.yes, u = t - (late ? T.yes : t >= T.cold1 ? T.cold1 : T.call), z0 = late ? .05 : t >= T.cold1 ? .035 : 0, m = [(late ? -1 : 1) * (.010 - .005 * u), .001, z0 + .006 * u];
      lit("C", { moon: 1.35, phoneB: .34 }, m, f); callScreen("C", m, t, ai, f);
    }
  } else {                                                              // the end card: her windows come back on
    const u = t - T.end, on = ease(u, .85, 1.25) * (u < 1.3 ? .8 + .2 * Math.sin(u * 40) : 1), heat = ease(u, .75, 1.7), m = [0, 0, .35 + .5 * ease(u, -2, 10)];
    lit("Z", { work: 1, fire: 1 + .12 * flick(t, 1), moon: 1.05, fireB: heat * (1 + .12 * flick(t, 4)), lampB: 1 }, m, f, { vig: .35, room: on }); snow(t, [1.85, -14.9 + .3 * u * .15, 3.55], [1.85, -14.9 + .3 * (u - .02) * .15, 3.55], { ground: H * .61, calm: 1 });
    const pop = (el, at, d = .3) => { const k = 1 - (1 - clamp((t - at) / d)) ** 3; el.style.opacity = k; el.style.transform = `translateY(${((1 - k) * 22).toFixed(1)}px)`; }, L = T.lines.slice(-3);
    pop($("#end img"), T.end + .02); pop($("#end h1"), L[0].start - .05); pop($("#num"), T.end + .5); pop($("#end p"), L[1].start - .05); pop($("#free"), L[2].start - .05);
    let k = 0; numEls.forEach((el, i) => { const d = /\d/.test(digits[i]), at = T.keys[Math.min(k, 9)]; if (d) k++; const q = clamp((t - at + .02) / .08), glow = clamp(1 - (t - at) / .5); el.style.opacity = mix(.34, 1, q); el.style.color = q && glow > 0 ? `rgb(${mix(255, 143, glow)},${mix(255, 180, glow)},255)` : "#fff"; });
  }
  $("#shade").style.opacity = top; const spoken = l && t < T.end && !(t < T.ring && l === T.lines[0]) && shot(t) === shot(l.start + .12); show(cap, spoken); if (spoken) { cap.style.top = place; cap.style.fontSize = `${size}px`; say(cap, l, t, { tag: l.who === "ai" ? "AI receptionist" : l.who === "caller" ? "Caller" : "" }); }
  $("#dim").style.opacity = ease(t, T.stop + 1, T.stop + 2);
}
const ready = loaded.then(() => { tex.black = texture(black); for (const n in pics) if (/^[A-Z]_/.test(n)) tex[n] = texture(pics[n]); });
window.seek = async (t) => { await ready; await document.fonts.ready; draw(t + PART[0]); };
if (!new URLSearchParams(location.search).has("render")) { const b = performance.now(); (async function go() { await window.seek(((performance.now() - b) / 1000) % T.stop); requestAnimationFrame(go); })(); }
