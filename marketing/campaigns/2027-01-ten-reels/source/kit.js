// Everything the ten reels share: the 3D set, the phone, light, camera and captions. Each reel is one short file in scenes/.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export { THREE };
export const T = window.T, $ = (s) => document.querySelector(s), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
export const spring = (u) => (u <= 0 ? 0 : 1 - Math.exp(-7.5 * u) * Math.cos(11 * u));
export const wob = (t, k) => Math.sin(t * .83 + k * 2.1) * .5 + Math.sin(t * 1.37 + k * 5.3) * .3 + Math.sin(t * 2.21 + k) * .2;
export const rand = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
export const buzzing = (t, list = T.buzz) => { const b = list.find(([a, e]) => t >= a && t < e); return b ? clamp((t - b[0]) / .03 + .45) * clamp((b[1] - t) / .04) : 0; };
export const talking = (t, who) => { const l = T.lines.find((l) => t >= l.start && t < l.end && (!who || l.who === who)); return l ? .35 + .65 * Math.abs(Math.sin(t * 9.1) * Math.cos(t * 3.7 + 1)) : 0; };
const A = "/marketing/private/reels/assets/", SCALE = window.PREVIEW ? .35 : .8;

export const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 9 / 16, .02, 40);
const renderer = new THREE.WebGLRenderer({ canvas: $("#gl"), antialias: true, preserveDrawingBuffer: true });
export { renderer as renderer3 }; renderer.setPixelRatio(1); renderer.setSize(1080 * SCALE, 1920 * SCALE, false); renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.55; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const waits = [], gltf = new GLTFLoader(), tex = new THREE.TextureLoader();

export function air(name = "machine_shop_01", power = .25, turn = 0) {
  waits.push(new HDRLoader().loadAsync(`${A}hdri/${name}.hdr`).then((h) => { h.mapping = THREE.EquirectangularReflectionMapping; scene.environment = h; scene.environmentIntensity = power; scene.environmentRotation.y = turn; }));
}
export function prop(name, { at = [0, 0, 0], turn = 0, size = 1, tint, parent = scene } = {}) {
  const g = new THREE.Group(); g.position.set(...at); g.rotation.y = turn; g.scale.setScalar(size); parent.add(g); g.part = {};
  waits.push(gltf.loadAsync(`${A}${name}/${name}.gltf`).then((m) => { m.scene.traverse((o) => { g.part[o.name] = o; if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (/glass/i.test(o.material.name)) { o.material = new THREE.MeshStandardMaterial({ color: "#fff", transparent: true, opacity: .05, roughness: .08 }); o.castShadow = false; } if (tint) Array.isArray(tint) ? o.material.color.setRGB(...tint) : o.material.color.set(tint); if (o.material.map) o.material.map.anisotropy = 4; } }); g.add(m.scene); }));
  return g;
}
// Points a clock hand: turn is 0..1 of the dial, 0 is twelve. It works out where the model's own hand points first.
export function hand(o, turn) {
  if (!o) return; const Z = new THREE.Vector3(0, 0, 1);
  if (!o.userData.rest) { const m = o.isMesh ? o : o.children.find((c) => c.isMesh), p = m.geometry.attributes.position, v = new THREE.Vector3(); let far = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyQuaternion(o.quaternion).setZ(0); if (v.lengthSq() > far.lengthSq()) far = v.clone(); } o.userData.rest = o.quaternion.clone(); o.userData.from = Math.atan2(far.x, far.y); }
  o.quaternion.setFromAxisAngle(Z, o.userData.from - turn * 2 * Math.PI).multiply(o.userData.rest);
}
export function surface(name, w, h, rep, { at = [0, 0, 0], tilt = [-Math.PI / 2, 0, 0], color = "#fff", rough = 1 } = {}) {
  const map = (k) => { const t = tex.load(`${A}tex/${name}_${k}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep * h / w); t.anisotropy = 4; if (k === "col") t.colorSpace = THREE.SRGBColorSpace; return t; };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: map("col"), roughnessMap: map("rough"), normalMap: map("nor"), color, roughness: rough })); m.position.set(...at); m.rotation.set(...tilt); m.receiveShadow = true; scene.add(m); return m;
}
export function box(w, h, d, { at = [0, 0, 0], color = "#889", metal = 0, rough = .6, r = .004, parent = scene, map } = {}) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough, map })); m.position.set(...at); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
export function lamp({ at, to = [0, 0, 0], color = "#ffc48a", power = 6, angle = .6, soft = .8, shadow = true }) {
  const l = new THREE.SpotLight(color, power, 0, angle, soft, 2); l.position.set(...at); l.target.position.set(...to); scene.add(l, l.target); l.base = power;
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -.0004; l.shadow.normalBias = .004; l.shadow.radius = 5; l.shadow.camera.near = .1; l.shadow.camera.far = 8; } return l;
}
// A sheet with drawing on it: draw(g, w, h). Used for signs and paper.
export function card(w, h, px, draw, { at = [0, 0, 0], glow = 0, parent = scene, rough = .8 } = {}) {
  const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: rough, side: 2, ...(glow ? { emissive: "#fff", emissiveMap: t, emissiveIntensity: glow } : {}) })); m.position.set(...at); m.castShadow = m.receiveShadow = true; parent.add(m);
  m.redraw = (d = draw) => { const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; d(g, c.width, c.height); t.needsUpdate = true; }; waits.push(document.fonts.ready.then(() => m.redraw())); return m;
}

// ---------- the phone. Its origin is the middle of its bottom edge. show(what, t, extra) draws the glass
const HANDSET = new Path2D("M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.3 1z");
const WAVES = [new Path2D("M30 30a34 34 0 0 0 0 40M120 30a34 34 0 0 1 0 40"), new Path2D("M14 19a52 52 0 0 0 0 62M136 19a52 52 0 0 1 0 62")];
const BODY = new THREE.MeshStandardMaterial({ color: "#1b2230", metalness: .85, roughness: .32 }), PW = .078, PH = .163, SW = 480, SH = 1020;
export function phone({ at = [0, 0, 0], turn = 0, lean = 0, glow = .5, parent = scene } = {}) {
  const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); g.position.set(...at); g.rotation.y = turn; tilt.rotation.x = lean; parent.add(g);
  const b = new THREE.Mesh(new RoundedBoxGeometry(PW, PH, .0085, 5, .0042), BODY); b.position.y = PH / 2; b.castShadow = true; tilt.add(b);
  const c = document.createElement("canvas"); c.width = SW; c.height = SH; const q = c.getContext("2d"), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(PW - .004, PH - .004), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); glass.position.set(0, PH / 2, .0044); tilt.add(glass);
  const l = new THREE.PointLight("#3a78f7", 0, .9, 2); l.position.set(0, PH / 2, .07); tilt.add(l); g.light = l; g.tilt = tilt; g.glass = glass; g.home = g.position.clone();
  g.show = (what, t, x = {}) => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, SW, SH); q.save(); q.beginPath(); q.roundRect(0, 0, SW, SH, 62); q.clip(); const [col, pow] = FACES[what](q, t, x); q.restore(); l.color.set(col); l.intensity = pow * glow * (x.dim ?? 1); tx.needsUpdate = true; return g; };
  g.rattle = (t, k, amp = 1) => { const n = Math.floor(t * 60 + 1e-6), s = (m) => { const v = Math.sin((n + 1) * 12.9898 * m + m * 78.233) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; tilt.position.x = k * amp * .0006 * s(1); tilt.position.z = k * amp * .0005 * s(1.7); tilt.rotation.z = k * amp * .011 * s(2.3); };
  return g;
}
const words = (q, s, x, y, font, color = "#fff", align = "center", sp = "0px") => { q.font = font; q.fillStyle = color; q.textAlign = align; q.letterSpacing = sp; q.fillText(s, x, y); };
const paint = (q, a, b, c, mid = .52) => { const g = q.createRadialGradient(SW / 2, SH * mid, 10, SW / 2, SH * mid, SH * .7); g.addColorStop(0, a); g.addColorStop(.47, b); g.addColorStop(1, c); q.fillStyle = g; q.fillRect(0, 0, SW, SH); };
const bars = (q, t, k, y, color, size = 210) => { for (let i = 0; i < 13; i++) { const m = 1 - Math.abs(i - 6) / 7.5, h = 13 + size * m * k * (.3 + .7 * Math.abs(Math.sin(t * 7.1 + i * 1.7 + 2 * Math.sin(i * 3.1 + t * 3.3)))); q.fillStyle = color; q.beginPath(); q.roundRect(SW / 2 - 6 * 28 + i * 28 - 7, y - h / 2, 14, h, 7); q.fill(); } };
function note(q, y, title, body, u, when = "now") {                       // one text message sliding in
  if (u <= 0) return 0; const p = spring(u * 1.35), h = 118 + title.length * 62 + body.length * 46; q.save(); q.globalAlpha = clamp(u / .06); q.translate(SW / 2, y); q.scale(mix(1.2, 1, p), mix(1.2, 1, p)); q.translate(-SW / 2, -(1 - p) * 60);
  q.shadowColor = "rgba(0,0,0,.45)"; q.shadowBlur = 32; q.shadowOffsetY = 10; q.fillStyle = "#f4f7fb"; q.beginPath(); q.roundRect(20, 0, SW - 40, h, 40); q.fill(); q.shadowColor = "transparent";
  words(q, "Text message", 50, 52, "640 27px Body", "#5a6577", "left"); words(q, when, SW - 50, 52, "560 27px Body", "#5a6577", "right"); title.forEach((s, i) => words(q, s, 49, 116 + i * 62, "800 60px Body", "#070b13", "left", "-2px")); body.forEach((s, i) => words(q, s, 50, 118 + title.length * 62 - 10 + i * 46, "620 40px Body", "#1f2a3c", "left", "-.6px")); q.restore(); return h;
}
const FACES = {
  off: (q) => { paint(q, "#0a0e16", "#070a10", "#040609"); return ["#000", 0]; },
  ring: (q, t, { k = 0, from = "(312) 555-0147", top = "Incoming call" }) => {
    paint(q, "#386ce0", "#13389e", "#05103a", .56); words(q, top, SW / 2, SH * .15, "560 37px Body", "rgba(255,255,255,.88)"); words(q, from, SW / 2, SH * .215, `760 ${from.length > 13 ? 55 : 60}px Body`, "#fff", "center", "-.6px");
    q.save(); q.translate(SW / 2, SH * .56); q.scale(2.5, 2.5); q.lineCap = "round"; q.lineWidth = 7; q.strokeStyle = q.fillStyle = "#fff"; WAVES.forEach((w, i) => { q.globalAlpha = mix(i ? .22 : .45, i ? .85 : 1, k); q.save(); q.translate(-75, -50); q.stroke(w); q.restore(); }); q.globalAlpha = 1; q.rotate(k * .13 * Math.sin(t * 52)); q.translate(-36, -36); q.scale(3, 3); q.fill(HANDSET); q.restore(); return ["#2f6bf0", .16 + .5 * k];
  },
  call: (q, t, { name = "Maple Heating", from = 0, k = 0, blue = false, sub }) => { const s = Math.max(0, Math.floor(t - from)); paint(q, blue ? "#2a57bd" : "#39465a", blue ? "#122c74" : "#1a212d", "#070a11"); words(q, sub ?? `0:${String(s).padStart(2, "0")}`, SW / 2, SH * .15, "560 37px Body", "rgba(255,255,255,.85)"); words(q, name, SW / 2, SH * .215, "760 58px Body", "#fff", "center", "-.6px"); bars(q, t, k, SH * .54, blue ? "#a9c7ff" : "#e3e9f1"); return [blue ? "#3a6fe0" : "#aebfd6", .16 + .22 * k]; },
  mail: (q, t, { n = 1, of = 3, k = 0 }) => { paint(q, "#33415a", "#18202e", "#070a11"); words(q, "Voicemail", SW / 2, SH * .15, "560 37px Body", "rgba(255,255,255,.85)"); words(q, `Message ${n} of ${of}`, SW / 2, SH * .215, "760 54px Body", "#fff", "center", "-.6px"); bars(q, t, k, SH * .54, "#a9c7ff"); return ["#7da2e0", .16 + .22 * k]; },
  missed: (q, t, { n = 14, u = 1 }) => { paint(q, "#26303f", "#141a24", "#06090e"); const p = mix(1.35, 1, spring(u)); q.save(); q.translate(SW / 2, SH * .5); q.scale(p, p); words(q, String(n), 0, 40, "780 250px Display", "#fff", "center", "-10px"); words(q, n === 1 ? "missed call" : "missed calls", 0, 130, "680 54px Body", "#a9c7ff"); q.restore(); return ["#8fb6ff", .3]; },
  form: (q, t, { rows, at }) => { paint(q, "#26303f", "#141a24", "#06090e"); words(q, "3 new messages", SW / 2, SH * .15, "760 52px Body"); rows.forEach((r, i) => { const y = SH * .27 + i * 195, u = t - at[i]; q.fillStyle = "rgba(255,255,255,.10)"; q.beginPath(); q.roundRect(34, y, SW - 68, 160, 34); q.fill(); words(q, r, 64, y + 58, "620 38px Body", "rgba(255,255,255,.8)", "left"); if (u > 0) { const p = mix(1.5, 1, spring(u * 1.5)); q.save(); q.translate(64, y + 124); q.scale(p, p); words(q, "nope", 0, 0, "780 56px Display", "#8fb6ff", "left", "-1px"); q.restore(); } }); return ["#8fb6ff", .28]; },
  text: (q, t, { title = ["Our AI booked", "the job."], body = [], at = 0, y = .2 }) => { paint(q, "#7189b0", "#2f4670", "#0d1629", .42); note(q, SH * y, title, body, t - at); return ["#a9c4f0", .45 + .7 * Math.exp(-Math.max(0, t - at) * 5) * (t >= at ? 1 : 0)]; },
  texts: (q, t, { list, at }) => { paint(q, "#7189b0", "#2f4670", "#0d1629", .42); let last = 0; list.forEach((b, i) => { note(q, 50 + i * 316, ["Our AI booked", "the job."], [b], t - at[i]); if (t >= at[i]) last = at[i]; }); return ["#a9c4f0", .4 + .7 * Math.exp(-Math.max(0, t - last) * 5)]; },
};

// ---------- the camera: shots = [{ t, from: [x,y,z], to: [x,y,z], fov, cut }]. It eases between them; cut jumps; drift keeps pushing in while it waits
export function shoot(t, shots, shake = 1) {
  let i = 0; while (i < shots.length - 1 && t >= shots[i + 1].t) i++; const a = shots[i], b = shots[i + 1], p = new THREE.Vector3(), to = new THREE.Vector3(); let k = 0;
  if (b && !b.cut) { const d = Math.min(b.take ?? .7, b.t - a.t); k = ease(t, b.t - d, b.t); }
  p.fromArray(a.from); to.fromArray(a.to); let fov = a.fov ?? 30; if (k > 0) { p.lerp(new THREE.Vector3(...b.from), k); to.lerp(new THREE.Vector3(...b.to), k); fov = mix(fov, b.fov ?? 30, k); }
  const until = b ? b.t : T.stop, push = (a.push ?? .06) * (1 - k) * clamp((t - a.t) / Math.max(1, until - a.t)); p.lerp(to, push); const h = p.distanceTo(to) * .006 * shake;
  p.x += h * wob(t, 1); p.y += h * .8 * wob(t, 2); camera.position.copy(p); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(to); camera.rotateZ(.004 * shake * wob(t, 3));
}

// ---------- words. The hook is there from the first frame; after that, captions arrive with the voice
const { curly, arrive } = window.PARTS, cap = $("#caps");
const rows = [];
export function hook(html, until) { const el = document.createElement("div"); el.className = "cap hook"; el.innerHTML = curly(html); cap.append(el); rows.push({ el, from: -1, to: until, spans: [], times: [] }); }
export function captions({ tags = false, skip = [], max = 26 } = {}) {
  const L = T.lines.filter((_, i) => !skip.includes(i)), parts = [];
  for (const l of L) {                                                    // a long line is split at its punctuation or its length, so there are never more than three rows on screen
    let part = []; const out = []; for (const w of l.words) { part.push(w); const s = part.map((x) => x[1]).join(" "); if ((/[.?!]$/.test(w[1]) && s.length > 12) || (/,$/.test(w[1]) && s.length > max * .7) || s.length > max * 1.9) { out.push(part); part = []; } } if (part.length) out.push(part);
    out.forEach((p, i) => parts.push({ who: l.who, words: p, end: i < out.length - 1 ? out[i + 1][0][0] : l.end }));
  }
  parts.forEach((p, i) => {
    const el = document.createElement("div"); el.className = `cap ${tags ? { girl: "ai", caller: "caller", boy: "" }[p.who] : ""}`; el.innerHTML = (tags && p.who !== "boy" ? `<b class="tag">${{ girl: "AI receptionist", caller: "Caller" }[p.who]}</b>` : "") + p.words.map(([, w]) => `<span>${curly(w)}</span>`).join(" "); cap.append(el);
    const next = Math.min(parts[i + 1]?.words[0][0] ?? 1e9, T.tag ?? 1e9, T.end ?? 1e9); rows.push({ el, from: p.words[0][0] - .1, to: Math.min(next - .06, p.end + .9), spans: [...el.querySelectorAll("span")], times: p.words.map((w) => w[0]) });
  });
}
export const say = (html, from, to) => { const el = document.createElement("div"); el.className = "cap"; el.innerHTML = curly(html); cap.append(el); rows.push({ el, from, to, spans: [el.firstElementChild ?? el], times: [from + .05] }); };
const place = (el, o) => { el.style.visibility = o > .003 ? "visible" : "hidden"; el.style.opacity = o; };

const PART = window.PART ?? [0, T.stop]; window.DURATION = PART[1] - PART[0];
export async function start(draw, { example = [0, 0] } = {}) {
  await Promise.all(waits); await Promise.all(["560 58px Body", "760 88px Body", "780 100px Display"].map((f) => document.fonts.load(f)));
  if (document.body.classList.contains("low")) camera.setViewOffset(1080, 1920, 0, -72, 1080, 1920);
  const frame = (t) => {
    draw(t); renderer.toneMappingExposure = 1.55 * (T.end ? 1 - .82 * ease(t, T.end, T.end + .4) : 1); renderer.render(scene, camera); $("#gl").style.filter = `${window.LOOKS ?? "saturate(1.28) contrast(1.07)"}${T.end && t > T.end ? ` blur(${(14 * ease(t, T.end, T.end + .4)).toFixed(1)}px) brightness(${(1 - .72 * ease(t, T.end, T.end + .4)).toFixed(2)})` : ""}`;
    for (const r of rows) { const o = clamp((t - r.from) / .05) * (1 - ease(t, r.to - .12, r.to + .04)); place(r.el, o); if (o > .003 && r.spans.length) arrive(r.spans, r.times, t); }
    place($("#eg"), example === true ? 1 - ease(t, T.end ?? 1e9, (T.end ?? 1e9) + .2) : t >= example[0] && t < example[1] ? 1 : 0);
    if (T.end) window.PARTS.end(t, T.end); if (T.tag) { $("#dark").style.opacity = ease(t, T.tag - .1, T.tag + .3); const k = 1 - (1 - clamp((t - T.tag) / .3)) ** 3; place($("#tag"), k); $("#tag").style.transform = `translateY(${((1 - k) * 40).toFixed(1)}px)`; }
  };
  window.frame = frame; window.go?.();
}
