// Draws one frame of the video at time t. Same t, same picture, every time.
const W = 1080, H = 1920, FPS = 30, T = window.T, GEO = window.GEO, $ = (s) => document.querySelector(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
const out = (t, a, d) => 1 - (1 - clamp((t - a) / d)) ** 3;
const spring = (u) => (u <= 0 ? 0 : 1 - Math.exp(-7.5 * u) * Math.cos(11 * u));
const wob = (t, k) => Math.sin(t * .83 + k * 2.1) * .5 + Math.sin(t * 1.37 + k * 5.3) * .3 + Math.sin(t * 2.21 + k) * .2;      // slow, never repeating
const rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

// ---------- the camera: where it looks (in the picture, 0 to 1), how close, and how far it has slid sideways
const KEYS = window.SHOTS(T);
function camera(t) {
  let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1], k = b.hard ? (t >= b.t ? 1 : 0) : b.even ? clamp((t - a.t) / (b.t - a.t)) : ease(t, a.t, b.t), c = {};
  for (const n of ["x", "y", "z", "tx", "ty", "d", "soft", "light", "haze"]) c[n] = mix(a[n] ?? 0, b[n] ?? 0, k);
  const h = (t > T.end ? .25 : 1) * .0011; c.x += h * wob(t, 1); c.y += h * .7 * wob(t, 2); c.r = h * .8 * wob(t, 3); return c;
}
// ---------- the phone: it rattles, and creeps a little further with every buzz
const burst = (t) => T.buzz.find(([a, b]) => t >= a && t < b);
const ampl = (t) => { const b = burst(t); return b ? clamp((t - b[0]) / .03 + .45) * clamp((b[1] - t) / .04) : 0; };
function phone(t) {
  let crept = 0; for (const [a, b] of T.buzz) crept += clamp((t - a) / (b - a)) * (b - a);
  const k = ampl(t), n = Math.floor(t * 60 + 1e-6), s = (m) => { const v = Math.sin((n + 1) * 12.9898 * m + m * 78.233) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }, thud = T.ding ? Math.exp(-Math.max(0, t - T.ding) * 16) * (t >= T.ding && t < T.ding + .3 ? 1 : 0) : 0;
  return [(k * 1.9 * s(1.0) + thud * 2 * s(1.3) + crept * CREEP[0]) / W, (k * 1.2 * s(1.7) + thud * 1.4 * s(2.1) + crept * CREEP[1]) / W, k * .0026 * s(2.3) + crept * CREEP[2]];
}
const CREEP = GEO.creep ?? [4.2, 2.4, -.0052];

// ---------- the glass: drawn flat here, laid on the phone by the graphics card
const SW = 760, SH = Math.round(SW * GEO.aspect), sc = Object.assign(document.createElement("canvas"), { width: SW, height: SH }), g = sc.getContext("2d");
const HANDSET = new Path2D("M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.3 1z");
const WAVES = [new Path2D("M30 30a34 34 0 0 0 0 40M120 30a34 34 0 0 1 0 40"), new Path2D("M14 19a52 52 0 0 0 0 62M136 19a52 52 0 0 1 0 62")];
const text = (s, x, y, font, color, align = "center", sp = "0px") => { g.font = font; g.fillStyle = color; g.textAlign = align; g.letterSpacing = sp; g.fillText(s, x, y); };
const calm = (t) => ease(t, T.pick, T.pick + .28);
function glass(t) {
  const cx = SW / 2, ring = t < T.pick, k = ampl(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const quiet = calm(t), bg = g.createRadialGradient(cx, SH * (ring ? .56 : .5), 20, cx, SH * .5, SH * .72);
  const col = (a, b, q) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], q))).join()})`;
  bg.addColorStop(0, col([56, 108, 224], [58, 68, 84], quiet)); bg.addColorStop(.45, col([19, 56, 158], [27, 33, 44], quiet)); bg.addColorStop(1, col([5, 16, 58], [9, 12, 18], quiet)); g.fillStyle = bg; g.fillRect(0, 0, SW, SH);
  const mid = SH * .57;
  const off = ease(t, T.pick, T.pick + .10), wave = ease(t, T.pick + .12, T.pick + .30);
  if (off < 1) {
    g.globalAlpha = 1 - off; text("Incoming call", cx, SH * .165, "560 58px Body", "rgba(255,255,255,.86)"); text("(312) 555-0147", cx, SH * .235, "760 88px Body", "#fff", "center", "-1px");
    g.save(); g.translate(cx, mid); g.scale(3.9, 3.9); g.lineCap = "round"; g.lineWidth = 7; g.strokeStyle = "#fff"; g.fillStyle = "#fff";      // the same ringing phone as in the still ads: a symbol, not a button
    WAVES.forEach((w, i) => { const u = (t * 2.1 - i * .28) % 1, on = k * (.55 + .45 * Math.cos(u * 6.283)); g.globalAlpha = (1 - off) * mix(i ? .22 : .42, i ? .8 : 1, on); g.save(); g.scale(1 + .035 * on, 1 + .035 * on); g.translate(-75, -50); g.stroke(w); g.restore(); });
    g.globalAlpha = 1 - off; g.rotate(k * .13 * Math.sin(t * 52)); g.translate(-36, -36); g.scale(3, 3); g.fill(HANDSET); g.restore();
  }
  if (wave > 0) {                                                       // someone's talking, and it isn't him
    const gone = ease(t, T.text - .22, T.text); g.globalAlpha = wave * (1 - gone);
    for (let i = 0; i < 13; i++) { const q = 1 - Math.abs(i - 6) / 7.5, talk = .3 + .7 * Math.abs(Math.sin(t * 7.1 + i * 1.7 + 2 * Math.sin(i * 3.1 + t * 3.3))) * (.55 + .45 * Math.sin(t * 4.3)), h = 22 + 300 * q * talk * (1 - gone); g.fillStyle = "#d9e1ea"; g.beginPath(); g.roundRect(cx - 6 * 44 + i * 44 - 11, mid - h / 2 - SH * .05, 22, h, 11); g.fill(); }
  }
  if (t >= T.text - .05) {
    const lit = out(t, T.ding - .02, .12); g.globalAlpha = lit; const l = g.createRadialGradient(cx, SH * .4, 20, cx, SH * .45, SH * .75); l.addColorStop(0, "#7189b0"); l.addColorStop(.5, "#2f4670"); l.addColorStop(1, "#0d1629"); g.fillStyle = l; g.fillRect(0, 0, SW, SH);
    const p = spring((t - T.ding) * 1.35), y0 = SH * GEO.note, h = 560, x0 = 34; g.globalAlpha = clamp((t - T.ding + .02) / .06);
    g.save(); g.translate(cx, y0); g.scale(mix(1.22, 1, p), mix(1.22, 1, p)); g.translate(-cx, -y0 + (1 - p) * -70);
    g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 50; g.shadowOffsetY = 18; g.fillStyle = "#f4f7fb"; g.beginPath(); g.roundRect(x0, y0, SW - 2 * x0, h, 62); g.fill(); g.shadowColor = "transparent";
    text("Text message", x0 + 48, y0 + 82, "640 42px Body", "#5a6577", "left"); text("now", SW - x0 - 48, y0 + 82, "560 42px Body", "#5a6577", "right");
    text("Our AI booked", x0 + 46, y0 + 190, "800 96px Body", "#070b13", "left", "-3px"); text("the job.", x0 + 46, y0 + 288, "800 96px Body", "#070b13", "left", "-3px");
    text("Furnace tune-up,", x0 + 48, y0 + 396, "620 66px Body", "#1f2a3c", "left", "-1px"); text("Thursday 9 AM.", x0 + 48, y0 + 476, "620 66px Body", "#1f2a3c", "left", "-1px"); g.restore();
  }
  g.globalAlpha = 1;
}

// ---------- the picture, on the graphics card: real light layers from the 3D scene, put back together for every frame
const gl = $("#gl").getContext("webgl2", { preserveDrawingBuffer: true, antialias: false }), N = 8;
const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; out vec4 o; const int N = ${N};
uniform sampler2D room, glow, near, mug, mug_glow, mug_cut, phone, phone_glow, phone_cut, handsA, handsB, glassMap;
uniform mat3 inv; uniform vec4 frontBox, handsBox; uniform vec2 at[N], slide[N], lamp, pc; uniform vec3 move[N], tint; uniform float zooms[N], rolls[N], dolly[N];
uniform float s_room, s_glow, s_near, s_mug, s_mug_glow, s_phone, s_phone_glow, s_hands, pose, aspect, corner, frame, soft, haze, focus, blur, light, shine, level, lampUp, vig;
const float R = 1920. / 1080.;
const mat3 IN = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
const mat3 OUT = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
vec3 agx(vec3 v) {
  v = clamp(log2(max(IN * v, vec3(1e-10))), -12.47393, 4.026069); vec3 x = (v + 12.47393) / 16.5, x2 = x * x, x4 = x2 * x2;
  vec3 y = 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232;
  float l = dot(y, vec3(.2126, .7152, .0722)); y = pow(max(y, 0.), vec3(1.25)); y = l + 1.25 * (y - l); return clamp(OUT * y, 0., 1.);
}
float hash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 lin(sampler2D s, vec2 q, float lod) { return pow(textureLod(s, q, lod).rgb, vec3(2.2)); }
vec2 turn(vec2 d, float a) { d.y *= R; d = mat2(cos(a), -sin(a), sin(a), cos(a)) * d; d.y /= R; return d; }
float rect(vec2 u, float r) { vec2 d = abs(u - vec2(.5, aspect * .5)) - vec2(.5, aspect * .5) + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float inside(vec2 u) { vec2 e = smoothstep(vec2(0.), vec2(.012), u) * smoothstep(vec2(1.), vec2(.988), u); return e.x * e.y; }
void main() {
  vec2 q = vec2(gl_FragCoord.x / 1080., 1. - gl_FragCoord.y / 1920.); vec3 sum = vec3(0.); vec2 off = vec2(0.); float dither = hash(vec3(gl_FragCoord.xy, 3.)) * 6.283;
  for (int i = 0; i < N; i++) {
    vec2 w = at[i] + turn(q - .5, rolls[i]) / zooms[i], s = w + off; float n = 1.;                                               // w: where this ray meets the phone's distance
    for (int k = 0; k < (i == 0 ? 7 : 2); k++) { n = pow(textureLod(near, clamp(s, .001, .999), haze * .45).r, 2.) * s_near; s = .5 + (w - .5 - slide[i] * (n - 1.)) / (1. + dolly[i] * (n - 1.)); } off = s - w;
    float a = float(i) * 2.399 + dither, r = sqrt((float(i) + .5) / float(N)), far = abs(n - focus) * soft + max(0., 1. - n) * haze + blur, fore = abs(1. - focus) * soft + blur; vec2 lens = vec2(cos(a), sin(a)) * r / vec2(1080., 1920.);
    s = clamp(s + lens * far, .001, .999); vec2 f = w + lens * fore; float lod = log2(max(1., far * .5)), lodF = log2(max(1., fore * .5));
    vec3 c = lin(room, s, lod) * s_room; vec2 hq = (s - handsBox.xz) / (handsBox.yw - handsBox.xz); float hi = inside(hq);
    if (hi > 0.) c = mix(c, mix(lin(handsA, hq, lod), lin(handsB, hq, lod), pose) * s_hands, hi);
    float up = smoothstep(.0625, .3125, s.y); c *= .42 + .58 * up;                                                            // darker behind the words
    vec2 lp = (s - lamp) * vec2(1.1, 1.6); c *= light * (1. + lampUp * (exp(-dot(lp, lp) * 9.) - .35) * (1. - smoothstep(.30, .9, n)));
    c += textureLod(glow, s, max(lod - 1., 0.)).r * textureLod(glow, s, max(lod - 1., 0.)).r * s_glow * tint * shine;
    vec2 m = (f - frontBox.xz) / (frontBox.yw - frontBox.xz), p = pc + turn(f - pc - move[i].xy, -move[i].z), pq = (p - frontBox.xz) / (frontBox.yw - frontBox.xz);
    float k = textureLod(mug_cut, clamp(m, 0., 1.), lodF).r * step(0., m.x) * step(m.x, 1.) * step(0., m.y) * step(m.y, 1.);
    if (k > 0.) c = mix(c, lin(mug, m, lodF) * s_mug * light * .52 / max(k, .05) + textureLod(mug_glow, m, lodF).r * textureLod(mug_glow, m, lodF).r * s_mug_glow * tint * shine, k);
    k = textureLod(phone_cut, clamp(pq, 0., 1.), lodF).r * step(0., pq.x) * step(pq.x, 1.) * step(0., pq.y) * step(pq.y, 1.);
    if (k > 0.) {
      vec3 b = lin(phone, pq, lodF) * s_phone * light / max(k, .05), h = inv * vec3(p, 1.); vec2 u = h.xy / h.z; float on = smoothstep(.005, -.005, rect(u, corner)); vec2 gu = vec2(u.x, u.y / aspect);
      b += tint * shine * .10 * smoothstep(.05, .0, abs(rect(u, corner)));                                                       // light caught by the edge of the glass
      vec3 g = pow(textureLod(glassMap, clamp(gu, 0., 1.), clamp(log2(max(1., fore * .8)), 0., 5.)).rgb, vec3(2.2)) * level; float x = gu.x * .8 + gu.y * .9 - .55 + slide[i].x * 5.; g += vec3(.75, .86, 1.) * .022 * smoothstep(-.18, .0, x) * smoothstep(.30, .02, x) * light;
      c = mix(c, mix(b, g, on), k);
    }
    sum += c;
  }
  vec3 c = agx(sum / float(N)); vec2 v = (q - vec2(.5, .47)) * vec2(.85, 1.); c *= 1. - vig * smoothstep(.12, .62, dot(v, v) * 1.7);
  c += (hash(vec3(gl_FragCoord.xy, frame)) + hash(vec3(gl_FragCoord.yx + 7., frame + 3.)) - 1.) * .016 * (1. - .6 * dot(c, vec3(.333))); o = vec4(c, 1.);
}`;
const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
const U = (n) => gl.getUniformLocation(prog, n), LAYERS = ["room", "glow", "near", "mug", "mug_glow", "mug_cut", "phone", "phone_glow", "phone_cut", "handsA", "handsB", "glassMap"], tex = {}, pics = {};
function load(name, im) {
  const i = LAYERS.indexOf(name); gl.activeTexture(gl.TEXTURE0 + i); if (!tex[name]) { tex[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[name]); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1i(U(name), i); }
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
}
const quad = GEO.quad, PC = [0, 1].map((i) => quad.reduce((s, p) => s + p[i], 0) / 4);

// ---------- words that arrive with the voice
function words(el, rows) { el.innerHTML = rows.map((r) => `<div>${r.map((w) => `<span>${w}</span>`).join(" ")}</div>`).join(""); return [...el.querySelectorAll("span")]; }
const said = (line) => T.lines[line].words.map((w) => w[0]);
const A = words($("#a"), [["Both", "hands"], ["in", "a", "furnace."], ["Guess", "what's"], ["ringing."]]), B = words($("#b"), [["Leave", "it."], ["Our", "AI"], ["picks", "up."]]), C = words($("#c"), [["You", "never"], ["stood", "up."]]);
const tB = [...said(2), ...said(3)], tC = said(5);
const arrive = (els, times, t) => els.forEach((s, i) => { const u = clamp((t - times[i] + .07) / .22), k = 1 - (1 - u) ** 4; s.style.opacity = clamp(u * 2.2); s.style.transform = `translateY(${((1 - k) * 46).toFixed(1)}px) scale(${mix(.94, 1, k).toFixed(4)})`; s.style.filter = u < 1 ? `blur(${((1 - k) * 7).toFixed(1)}px)` : ""; });
const show = (el, o) => { el.style.visibility = o > .003 ? "visible" : "hidden"; el.style.opacity = o; };

// ---------- dust in the work light
const du = $("#dust").getContext("2d"), motes = Array.from({ length: 46 }, () => ({ x: rnd() * 1.3 - .15, y: rnd() * .8 - .05, z: .4 + rnd() * 1.5, p: rnd() * 6.3, r: .8 + rnd() * 1.6 }));
function dust(t, c) {
  du.clearRect(0, 0, W, H); const a = c.light * (1 - ease(t, T.end - .1, T.end + .3));
  for (const m of motes) {
    const x = m.x + .02 * wob(t * .8, m.p) + .006 * t * Math.sin(m.p), y = (((m.y - .007 * t * m.z) % .85) + .85) % .85 + .008 * wob(t, m.p + 3), k = c.z * (1 + c.d * (m.z - 1)), X = (.5 + (x - c.x) * k + c.tx * (m.z - 1)) * W, Y = (.5 + (y - c.y) * k + c.ty * (m.z - 1)) * H;
    const d = Math.hypot((x - GEO.lamp[0]) * 1.2, y - GEO.lamp[1]), o = a * .42 * Math.exp(-d * d * 7) * (.55 + .45 * Math.sin(t * 1.3 + m.p)), R = m.r * (1.4 + Math.abs(m.z - 1) * 4.5) * k; if (o < .01) continue;
    const q = du.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, `rgba(255,240,214,${o.toFixed(3)})`); q.addColorStop(.5, `rgba(255,240,214,${(o * .55).toFixed(3)})`); q.addColorStop(1, "rgba(255,240,214,0)"); du.fillStyle = q; du.fillRect(X - R, Y - R, 2 * R, 2 * R);
  }
}

// ---------- his hands: 0 to 1 is how far the wrist has turned the nut driver. He stops when it rings, and goes back to it on "Leave it."
const wrist = (t) => { const [go, one] = T.turn, p = (((t - go) / one) % 1 + 1) % 1; return t < .62 ? mix(.25, .62, ease(t, 0, .55)) : t < go ? .62 + .03 * wob(t * 1.6, 4) : t < go + .3 ? mix(.62, .02, ease(t, go, go + .3)) : p < .5 && t < go + one ? mix(.02, .98, ease(p, .28, .54)) : p < .54 ? .02 + .96 * ease(p, .02, .54) : .98 - .96 * ease(p, .57, .98); };

// ---------- one frame
const PART = window.PART ?? [0, T.stop];                                      // render.sh draws the video in four parts at once
window.DURATION = PART[1] - PART[0];
let held = [-1, -1];
function draw(t) {
  const c = camera(t), sub = Array.from({ length: N }, (_, i) => t + ((i + .5) / N - .5) * .55 / FPS), cs = sub.map(camera), ps = sub.map((u) => phone(Math.max(0, u))), end = ease(t, T.end, T.end + .4), k = ampl(t);
  glass(t); load("glassMap", sc);
  const pose = clamp(wrist(t)) * (GEO.poses - 1), p0 = Math.min(GEO.poses - 2, Math.floor(pose)); [p0, p0 + 1].forEach((p, i) => { if (held[i] !== p) { load(i ? "handsB" : "handsA", pics[`hands_${String(p).padStart(2, "0")}`]); held[i] = p; } }); gl.uniform1f(U("pose"), pose - p0);
  gl.uniform1fv(U("zooms"), cs.map((v) => v.z)); gl.uniform1fv(U("rolls"), cs.map((v) => v.r)); gl.uniform1fv(U("dolly"), cs.map((v) => v.d)); gl.uniform2fv(U("at"), cs.flatMap((v) => [v.x, v.y])); gl.uniform2fv(U("slide"), cs.flatMap((v) => [v.tx, v.ty])); gl.uniform3fv(U("move"), ps.flat());
  const ringing = t < T.pick, msg = t >= T.ding;
  const g0 = ringing ? .17 + 1.02 * k : msg ? .50 + .8 * Math.exp(-(t - T.ding) * 5) : mix(.34, .10, ease(t, T.pick, T.pick + .22));
  gl.uniform1f(U("shine"), g0 * (1 - .35 * end)); gl.uniform3fv(U("tint"), ringing ? [.10, .29, 1.05] : msg ? [.40, .56, .86] : [.42, .52, .70]); gl.uniform1f(U("level"), (t < T.pick + .28 ? mix(1.7 + 1.1 * k, 1, calm(t)) : msg ? 3.6 : 1) * (1 - .97 * ease(t, T.end, T.end + .17)));
  gl.uniform2f(U("lamp"), GEO.lamp[0] + .075 * Math.sin(t * 1.35 + .4) + .015 * Math.sin(t * 3.1), GEO.lamp[1] + .012 * Math.cos(t * 1.35)); gl.uniform1f(U("lampUp"), .34); gl.uniform1f(U("light"), 1.5 * c.light * (1 + .012 * wob(t * 3, 9)));
  gl.uniform1f(U("frame"), Math.round(t * FPS)); gl.uniform1f(U("soft"), c.soft); gl.uniform1f(U("haze"), c.haze); gl.uniform1f(U("focus"), mix(1, .27, clamp(c.soft / 9))); gl.uniform1f(U("blur"), 24 * end); gl.uniform1f(U("vig"), .38);
  gl.drawArrays(gl.TRIANGLES, 0, 3); dust(t, c);

  const offA = ease(t, T.lines[2].start - .22, T.lines[2].start - .02), offB = ease(t, T.text - .14, T.text + .04);
  show($("#a"), 1 - offA); $("#a").style.transform = `translateY(${(-60 * offA).toFixed(1)}px)`; const bz = k * (t < T.pick ? 1 : 0); A[7].style.transform = `translate(${(bz * 3.4 * Math.sin(t * 171)).toFixed(1)}px,${(bz * 2.2 * Math.sin(t * 233)).toFixed(1)}px)`;
  show($("#b"), t > tB[0] - .1 ? 1 - offB : 0); arrive(B, tB, t); $("#b").style.transform = `translateY(${(-60 * offB).toFixed(1)}px)`;
  show($("#c"), t > tC[0] - .1 ? 1 - ease(t, T.end, T.end + .12) : 0); arrive(C, tC, t);
  show($("#eg"), 1 - ease(t, T.end + .06, T.end + .2));                                  // on from the first frame, because the ringing is an example too. Stays until the text on the phone has gone dark
  const e = out(t, T.end + .16, .28); show($("#end"), e); $("#end").style.transform = `scale(${mix(.965, 1, e).toFixed(4)})`;
}
const files = { room: "room.jpg", glow: "glow.jpg", near: "near.jpg", mug: "mug.jpg", mug_glow: "mug_glow.jpg", mug_cut: "mug_cut.png", phone: "phone.jpg", phone_glow: "phone_glow.jpg", phone_cut: "phone_cut.png" }; for (let i = 0; i < GEO.poses; i++) { const n = `hands_${String(i).padStart(2, "0")}`; files[n] = `${n}.jpg`; }
const ready = Promise.all(Object.entries(files).map(async ([n, f]) => { const im = new Image(); im.src = `layers/${f}`; await im.decode(); pics[n] = im; })).then(async () => {
  for (const n in pics) if (LAYERS.includes(n)) load(n, pics[n]); for (const n in GEO.scale) gl.uniform1f(U("s_" + n), GEO.scale[n]);
  gl.uniform4fv(U("frontBox"), GEO.front_crop); gl.uniform4fv(U("handsBox"), GEO.hands_crop); gl.uniformMatrix3fv(U("inv"), true, GEO.inverse.flat()); gl.uniform1f(U("aspect"), GEO.aspect); gl.uniform1f(U("corner"), GEO.corner); gl.uniform2fv(U("pc"), PC);
  await Promise.all(["560 58px Body", "760 88px Body", "780 100px Display"].map((f) => document.fonts.load(f)));
});
window.seek = async (t) => { await ready; await document.fonts.ready; draw(t + PART[0]); };
if (!new URLSearchParams(location.search).has("render")) { const b = performance.now(); (async function go() { await window.seek(((performance.now() - b) / 1000) % T.stop); requestAnimationFrame(go); })(); }
