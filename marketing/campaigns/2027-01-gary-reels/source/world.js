// The night world all five reels share: people, street, van, Earth, moon, stars, glow and the small captions.
// The phone, camera helpers and timing come from the ten reels' kit.
import { T, $, THREE, scene, camera, renderer3 as renderer, clamp, mix, ease, spring, wob, rand, start as kitStart, phone as kitPhone, prop, buzzing, talking } from "../../2027-01-ten-reels/source/kit.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export { T, $, THREE, scene, camera, renderer, clamp, mix, ease, spring, wob, rand, prop, buzzing, talking };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
camera.near = .05; camera.far = 900; renderer.shadowMap.enabled = false; scene.background = new THREE.Color("#01030a");
const BLUE = "#3f86ff", PALE = "#bcd6ff";

// ---------- light: one cold moon from behind, a little fill, and a blue edge on everything
export const moonlight = new THREE.DirectionalLight("#6aa2ff", 2.3); moonlight.position.set(-3, 6, -6); scene.add(moonlight);
export const fill = new THREE.DirectionalLight("#ffe6cc", .95); fill.position.set(3, 4, 7); scene.add(fill); export const sky = new THREE.HemisphereLight("#2c4f9e", "#04060f", .55); scene.add(sky);
export function mat(color, { glow = 0, rim = 1, rough = .7, metal = 0, vc = false, ...o } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, vertexColors: vc, emissive: glow ? color : "#000", emissiveIntensity: glow, ...o });
  if (rim) m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n float rimK = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.6); totalEmissiveRadiance += vec3(.14, .36, .95) * rimK * ${(rim * 1.15).toFixed(2)};`); };
  return m;
}
export const lit = (color, power = 1.6, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), ...o });
export const add = (geo, m, at = [0, 0, 0], parent = scene, turn) => { const x = new THREE.Mesh(geo, m); x.position.set(...at); if (turn) x.rotation.set(...turn); parent.add(x); return x; };
export const group = (parent = scene, at = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...at); parent.add(g); return g; };

// ---------- people, 1.8 tall, no faces. pose() takes angles; anything left out goes back to standing
const SKIN = "#e9b48c", limb = (r, l, n) => { const g = new THREE.CapsuleGeometry(r, l, n > 8 ? 5 : 2, n); g.translate(0, -l / 2, 0); return g; };
export function person({ shirt = "#2d63d8", trousers = "#39486e", cap = "#1746b4", hair = "#2a1c16", skin = SKIN, kind = "tech", detail = 14, parent = scene } = {}) {
  const n = detail, g = group(parent), M = { shirt: mat(shirt), trousers: mat(trousers), skin: mat(skin), cap: mat(cap), hair: mat(hair), boot: mat("#3b2a20"), belt: mat("#8a5a2c"), white: mat("#dfe8f7") };
  const hips = group(g, [0, .88, 0]); add(new THREE.CapsuleGeometry(.135, .1, 4, n), M.trousers, [0, .0, 0], hips, [0, 0, Math.PI / 2]);
  const chest = group(hips, [0, .06, 0]); const body = add(new THREE.CapsuleGeometry(.185, .26, 5, n), M.shirt, [0, .26, 0], chest); body.scale.set(1.08, 1, .78);
  if (kind === "tech") { add(new THREE.TorusGeometry(.175, .035, 6, n * 1.5 | 0), M.belt, [0, .03, 0], chest, [Math.PI / 2, 0, 0]).scale.set(1.1, .85, 1); add(new THREE.BoxGeometry(.1, .15, .07), M.belt, [.2, -.04, .03], chest); if (n > 8) add(new THREE.BoxGeometry(.1, .05, .01), M.white, [-.08, .36, .146], chest); }
  const neck = group(chest, [0, .52, 0]); add(new THREE.CylinderGeometry(.06, .065, .1, n), M.skin, [0, .02, 0], neck); const head = group(neck, [0, .19, 0]); add(new THREE.SphereGeometry(.145, n, n), M.skin, [0, 0, 0], head).scale.set(.95, 1.1, 1);
  if (kind === "tech") { add(new THREE.SphereGeometry(.156, n, n >> 1, 0, 7, 0, Math.PI / 2), M.cap, [0, .03, 0], head).scale.set(1, .95, 1.04); add(new THREE.CylinderGeometry(.13, .13, .02, n), M.cap, [0, .04, .12], head).scale.set(1, 1, 1.05); }
  else { add(new THREE.SphereGeometry(.163, n, n), M.hair, [0, .035, -.03], head).scale.set(1, 1.08, .98); if (kind === "caller") add(new THREE.CapsuleGeometry(.1, .2, 4, n), M.hair, [0, -.1, -.1], head); }
  const J = { hips, chest, head, neck };
  for (const [k, s] of [["L", 1], ["R", -1]]) {
    const sh = group(chest, [.215 * s, .43, 0]); add(limb(.066, .24, n), M.shirt, [0, 0, 0], sh); const el = group(sh, [0, -.27, 0]); add(limb(.052, .2, n), kind === "tech" ? M.skin : M.shirt, [0, 0, 0], el); const hand = group(el, [0, -.25, 0]); add(new THREE.SphereGeometry(.064, n, n >> 1), M.skin, [0, 0, 0], hand);
    const hip = group(hips, [.1 * s, -.03, 0]); add(limb(.09, .34, n), M.trousers, [0, 0, 0], hip); const kn = group(hip, [0, -.4, 0]); add(limb(.074, .32, n), M.trousers, [0, 0, 0], kn); const foot = group(kn, [0, -.4, 0]); add(new THREE.CapsuleGeometry(.068, .13, 3, n), M.boot, [0, 0, .05], foot, [Math.PI / 2, 0, 0]);
    Object.assign(J, { ["sh" + k]: sh, ["el" + k]: el, ["hand" + k]: hand, ["hip" + k]: hip, ["kn" + k]: kn, ["foot" + k]: foot });
  }
  g.J = J;
  // arm: [forward, out, bend], leg: [forward, bend], head: [down, turn, tilt], chest: [forward, turn, side], up: height of the hips
  g.pose = ({ armL = [0, .12, .15], armR = [0, .12, .15], legL = [0, 0], legR = [0, 0], head: h = [0, 0, 0], chest: c = [0, 0, 0], up = 0 } = {}) => {
    J.shL.rotation.set(-armL[0], 0, armL[1]); J.elL.rotation.x = -armL[2]; J.shR.rotation.set(-armR[0], 0, -armR[1]); J.elR.rotation.x = -armR[2]; J.hipL.rotation.x = -legL[0]; J.knL.rotation.x = legL[1]; J.hipR.rotation.x = -legR[0]; J.knR.rotation.x = legR[1];
    J.neck.rotation.set(h[0], h[1], h[2]); chest.rotation.set(c[0], c[1], c[2]); hips.position.y = .88 + up; return g;
  };
  return g.pose();
}
export const blend = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { const z = q === "up" ? 0 : { armL: [0, .12, .15], armR: [0, .12, .15] }[q] ?? [0, 0, 0], x = a[q] ?? z, y = b[q] ?? z; o[q] = q === "up" ? mix(x, y, k) : y.map((v, i) => mix(x[i] ?? 0, v, k)); } return o; };
export const run = (t, s = 9) => { const a = Math.sin(t * s), b = Math.cos(t * s); return { armL: [-a * .9, .15, 1.3], armR: [a * .9, .15, 1.3], legL: [a * .95, .5 - b * .75], legR: [-a * .95, .5 + b * .75], chest: [.22, 0, 0], up: Math.abs(b) * .05 }; };
export const LOOKUP = { head: [-.5, 0, 0], armR: [2.6, .35, .5], armL: [0, .2, .2] }, SHRUG = { armL: [.55, .5, 1.5], armR: [.55, .5, 1.5], head: [.05, 0, .22] }, ONPHONE = { armR: [1.5, .02, 2.2], head: [.05, 0, -.14] }, STARE = { armR: [.95, .05, 1.25], head: [.45, 0, 0] };
// Many copies of one person in one pose. spots = [[x, y, z, turn, size]]
export function bake(p) { p.updateMatrixWorld(true); const inv = p.matrixWorld.clone().invert(), gs = []; p.traverse((o) => { if (!o.isMesh) return; const g = o.geometry.clone().toNonIndexed(); g.deleteAttribute("uv"); g.applyMatrix4(o.matrixWorld).applyMatrix4(inv); const c = o.material.color, n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); gs.push(g); }); return mergeGeometries(gs); }
export function crowd(geo, spots, parent = scene, rim = 1) {
  const m = new THREE.InstancedMesh(geo, mat("#fff", { vc: true, rim }), spots.length), d = new THREE.Object3D(); m.frustumCulled = false; parent.add(m);
  m.set = (i, x, y, z, turn = 0, s = 1) => { d.position.set(x, y, z); d.rotation.set(0, turn, 0); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.instanceMatrix.needsUpdate = true; }; spots.forEach((s, i) => m.set(i, ...s)); return m;
}

// ---------- the street
export const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const q = c.getContext("2d"), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(.18, "rgba(255,255,255,.55)"); g.addColorStop(.5, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(255,255,255,0)"); q.fillStyle = g; q.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
export const halo = (size, color = BLUE, parent = scene, at = [0, 0, 0], opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false })); s.scale.setScalar(size); s.position.set(...at); parent.add(s); return s; };
export function house(x, z, turn = 0, { w = 7, h = 5.2, d = 7, parent = scene, on = .6, seed = 1 } = {}) {
  const g = group(parent, [x, 0, z]), r = rand(seed * 97 + 5); g.rotation.y = turn; const wall = mat("#2b3a63", { rim: .1 }), roof = mat("#10182e", { rim: .3 });
  add(new THREE.BoxGeometry(w, h, d), wall, [0, h / 2, 0], g); const s = new THREE.Shape([new THREE.Vector2(-w / 2 - .4, 0), new THREE.Vector2(w / 2 + .4, 0), new THREE.Vector2(0, w * .42)]); const rg = new THREE.ExtrudeGeometry(s, { depth: d + .8, bevelEnabled: false }); add(rg, roof, [0, h, -d / 2 - .4], g);
  const warm = lit("#ffc46e", 1.35), dark = mat("#0a1226", { rim: .2 }), bar = mat("#1a2646", { rim: 0 }); g.win = [];
  for (const [wx, wy] of [[-w * .27, 1.5], [w * .27, 1.5], [-w * .27, 3.7], [w * .27, 3.7]]) { const m = add(new THREE.PlaneGeometry(1.25, 1.35), r() < on ? warm : dark, [wx, wy, d / 2 + .02], g); add(new THREE.BoxGeometry(.07, 1.4, .05), bar, [wx, wy, d / 2 + .04], g); add(new THREE.BoxGeometry(1.3, .07, .05), bar, [wx, wy, d / 2 + .04], g); g.win.push(m); }
  add(new THREE.PlaneGeometry(1.1, 2.2), mat("#38538f", { rim: .3 }), [0, 1.1, d / 2 + .02], g); return g;
}
export function streetlight(x, z, side = 1, parent = scene) {
  const g = group(parent, [x, 0, z]), m = mat("#1c2947", { rim: .6 }); add(new THREE.CylinderGeometry(.06, .09, 5, 8), m, [0, 2.5, 0], g); add(new THREE.BoxGeometry(1.2, .08, .1), m, [.55 * side, 5, 0], g); add(new THREE.BoxGeometry(.6, .06, .2), lit("#ffe2b0", 2.2), [1 * side, 4.93, 0], g); halo(2.6, "#ffb45a", g, [1 * side, 4.9, 0], .75); const pool = add(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: glowTex, color: "#c97a2a", transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }), [1 * side, .03, 0], g, [-Math.PI / 2, 0, 0]);
  const c = add(new THREE.ConeGeometry(1.9, 4.9, 24, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, vertexShader: "varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying float h; void main(){ gl_FragColor = vec4(vec3(1.,.62,.25) * h * h * .26, 1.); }" }), [1 * side, 2.45, 0], g); return g;
}
export function street({ rows = 7, gap = 11, parent = scene, on = .6 } = {}) {
  const g = group(parent), L = rows * gap + 30; add(new THREE.PlaneGeometry(400, 400), mat("#0b1530", { rim: 0, rough: 1 }), [0, -.02, 0], g, [-Math.PI / 2, 0, 0]); add(new THREE.PlaneGeometry(7, L), mat("#141c33", { rim: 0, rough: .9 }), [0, 0, -L / 2 + 20], g, [-Math.PI / 2, 0, 0]);
  const line = lit("#ffcf8a", .7); for (let z = 16; z > -L + 24; z -= 4) add(new THREE.PlaneGeometry(.16, 2), line, [0, .012, z], g, [-Math.PI / 2, 0, 0]); for (const s of [-1, 1]) add(new THREE.PlaneGeometry(.1, L), line, [3.5 * s, .012, -L / 2 + 20], g, [-Math.PI / 2, 0, 0]);
  g.houses = []; for (let i = 0; i < rows; i++) for (const s of [-1, 1]) { g.houses.push(house(s * 11.5, -i * gap - 3, -s * Math.PI / 2, { parent: g, seed: i * 2 + (s > 0) + 1, on })); streetlight(s * 4.4, -i * gap + 3, -s, g); } return g;
}
export const fog = (near, far, color = "#040b20") => { scene.fog = new THREE.Fog(color, near, far); scene.background = new THREE.Color(color); };
export function van(at = [0, 0, 0], turn = 0, parent = scene) {
  const g = group(parent, at); g.rotation.y = turn; const w = mat("#dfe9fb", { rim: .5, rough: .4 }), b = mat("#1f55d6", { rim: .4 }), k = mat("#0a0f1c", { rim: .5 });
  add(new THREE.BoxGeometry(2, 1.75, 3.7), w, [0, 1.3, -.4], g); add(new THREE.BoxGeometry(2, .95, 1.3), w, [0, .9, 2], g); add(new THREE.BoxGeometry(2.04, .3, 5.06), b, [0, .75, .15], g); const s = add(new THREE.BoxGeometry(1.8, .85, .06), k, [0, 1.72, 1.7], g, [-.5, 0, 0]); for (const x of [-1, 1]) for (const z of [-1.5, 1.75]) add(new THREE.CylinderGeometry(.4, .4, .26, 18), k, [x * .92, .4, z], g, [0, 0, Math.PI / 2]); for (const x of [-.7, .7]) { add(new THREE.BoxGeometry(.35, .2, .05), lit("#eaf3ff", 2), [x, .95, 2.67], g); } return g;
}
export function stars(n = 1500, r = 420, size = 1.5, seed = 3) {
  const q = rand(seed), a = new Float32Array(n * 3), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = q() * 2 - 1, f = q() * 6.283, s = Math.sqrt(1 - u * u), b = .25 + q() ** 3; a.set([r * s * Math.cos(f), r * u, r * s * Math.sin(f)], i * 3); c.set([b * .8, b * .9, b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false })); p.material.size = size * 1.8; p.frustumCulled = false; scene.add(p); return p;
}
// Lines rushing past: along = direction of travel. Used for speed.
export function streaks(n = 160, spread = 7, len = 5, seed = 9, parent = scene) {
  const q = rand(seed), m = new THREE.InstancedMesh(new THREE.BoxGeometry(.018, 1, .018), new THREE.MeshBasicMaterial({ color: "#8fb8ff", transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), n), d = new THREE.Object3D(), s = Array.from({ length: n }, () => [(q() - .5) * 2, q(), (q() - .5) * 2, .5 + q()]); m.frustumCulled = false; parent.add(m);
  m.go = (t, speed, center = [0, 0, 0], k = 1) => { const H = 30; s.forEach(([x, y, z, v], i) => { const r = Math.hypot(x, z), f = r < .25 ? .25 / (r + .01) : 1; d.position.set(center[0] + x * f * spread, center[1] + ((((y * H - t * speed * v) % H) + H) % H) - H / 2, center[2] + z * f * spread); d.scale.set(1, len * v * k + .001, 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; m.visible = k > .01; }; return m;
}

// ---------- Earth and moon. lonLat() gives a point on a globe of that radius (the map is Natural Earth, public domain)
const LAND = await (await fetch(new URL("land.json", import.meta.url))).json();
export const lonLat = (lon, lat, r = 1) => { const a = (90 - lat) * Math.PI / 180, b = (lon + 180) * Math.PI / 180; return V(-r * Math.sin(a) * Math.cos(b), r * Math.cos(a), r * Math.sin(a) * Math.sin(b)); };
export const CHICAGO = [-87.6, 41.9];
export function earth(r, { lights = true, parent = scene } = {}) {
  const c = document.createElement("canvas"), W = 4096, H = 2048; c.width = W; c.height = H; const q = c.getContext("2d"); q.fillStyle = "#06153c"; q.fillRect(0, 0, W, H); q.strokeStyle = "rgba(90,150,255,.12)"; q.lineWidth = 2; for (let i = 0; i < 24; i++) { q.beginPath(); q.moveTo(i * W / 24, 0); q.lineTo(i * W / 24, H); q.stroke(); } for (let i = 1; i < 12; i++) { q.beginPath(); q.moveTo(0, i * H / 12); q.lineTo(W, i * H / 12); q.stroke(); }
  const path = new Path2D(); for (const p of LAND) for (const ring of p) { ring.forEach(([x, y], i) => path[i ? "lineTo" : "moveTo"]((x + 180) / 360 * W, (90 - y) / 180 * H)); path.closePath(); } q.fillStyle = "#17409c"; q.fill(path, "evenodd"); q.save(); q.clip(path, "evenodd"); const z = rand(5); if (lights) for (let i = 0; i < 9000; i++) { const x = z() * W, y = H * (.14 + .62 * z()); q.fillStyle = `rgba(255,214,150,${.15 + .7 * z() ** 3})`; const s = 1 + 3 * z() ** 4; q.fillRect(x, y, s, s); } q.restore(); q.strokeStyle = "#9cc4ff"; q.lineWidth = 3.5; q.shadowColor = "#4b8cff"; q.shadowBlur = 14; q.stroke(path);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const g = group(parent), ball = add(new THREE.SphereGeometry(r, 128, 80), new THREE.MeshStandardMaterial({ map: t, emissive: "#fff", emissiveMap: t, emissiveIntensity: .36, roughness: .8, fog: false }), [0, 0, 0], g); g.ball = ball;
  add(new THREE.SphereGeometry(r * 1.09, 64, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, vertexShader: "varying vec3 n; varying vec3 p; void main(){ n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position,1.); p = q.xyz; gl_Position = projectionMatrix * q; }", fragmentShader: "varying vec3 n; varying vec3 p; void main(){ float k = clamp(dot(normalize(p), n), 0., 1.); gl_FragColor = vec4(vec3(.2,.5,1.) * pow(k, 2.2) * 3.2, 1.); }" }), [0, 0, 0], g); return g;
}
export function moon(r, { parent = scene, at = [0, 0, 0], seed = 4 } = {}) {
  const g = new THREE.SphereGeometry(r, 160, 100), q = rand(seed), pits = Array.from({ length: 95 }, () => { const u = q() * 2 - 1, f = q() * 6.283, s = Math.sqrt(1 - u * u); return [s * Math.cos(f), u, s * Math.sin(f), .04 + .2 * q() ** 3]; }), p = g.attributes.position, v = V(0, 0, 0), col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let h = 0, dark = 0; for (const [x, y, z, w] of pits) { const d = Math.acos(clamp(v.x * x + v.y * y + v.z * z, -1, 1)) / w; if (d < 1.35) { h += (d < 1 ? (d * d - 1) * .16 + .06 * d ** 6 : .06 * (1 - (d - 1) / .35)) * w; dark += d < 1 ? .16 : 0; } } const m = .5 + .5 * Math.sin(v.x * 3.1 + 1) * Math.sin(v.y * 2.3 + 2) * Math.sin(v.z * 2.9); const k = .52 - Math.min(.24, dark) - m * .16; col.set([k * .82, k * .91, k], i * 3); v.multiplyScalar(r * (1 + h)); p.setXYZ(i, v.x, v.y, v.z); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return add(g, mat("#ffffff", { vc: true, rim: .35, rough: 1, fog: false }), at, parent);
}
export function phone(size = 1, o = {}) { const outer = group(o.parent ?? scene); const p = kitPhone({ glow: .9, ...o, parent: outer }); outer.scale.setScalar(size); outer.p = p; p.light.distance = 1.2 * size; p.light.decay = 1.2; p.glass.material.fog = false; outer.show = p.show; outer.rattle = p.rattle; return outer; }

// ---------- the camera: keys = [{ t, from, to, fov, roll, cut }]. It flies smoothly through them and never sits still
export function fly(t, keys, shake = 1) {
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1].t) i++; let s = i; while (s > 0 && !keys[s].cut) s--; let e = i; while (e < keys.length - 1 && !keys[e + 1].cut) e++;
  const a = keys[i], b = i < e ? keys[i + 1] : a, z = i > s ? keys[i - 1] : a, y = i + 1 < e ? keys[i + 2] : b, u = b === a ? 0 : clamp((t - a.t) / (b.t - a.t)), get = (k, f) => (Array.isArray(k[f]) ? k[f] : [k[f] ?? (f === "fov" ? 45 : 0)]);
  const h = (f) => get(a, f).map((p, j) => { const q = get(b, f)[j]; if (a === b) return p; const m0 = z === a ? 0 : (q - get(z, f)[j]) / (b.t - z.t) * (b.t - a.t), m1 = y === b ? 0 : (get(y, f)[j] - p) / (y.t - a.t) * (b.t - a.t), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * q + (u3 - u2) * m1; });
  const p = V(...h("from")), to = V(...h("to")), n = p.distanceTo(to) * .008 * shake; if (a === b || !keys[i + 1]) p.lerp(to, .05 * clamp((t - a.t) / 4)); p.x += n * wob(t, 1); p.y += n * wob(t, 2); camera.position.copy(p); camera.fov = h("fov")[0]; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(to); camera.rotateZ(h("roll")[0] + .006 * shake * wob(t, 3));
}

// ---------- the small captions, one to three words at a time in the middle, and the glow over the picture
const css = document.createElement("style"); css.textContent = `#gl{z-index:0}#shade{background:radial-gradient(ellipse 85% 70% at 50% 48%,transparent 55%,rgba(0,2,12,.62))}#glow{position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:screen;opacity:.8}#white{position:absolute;inset:0;background:#dbe9ff;opacity:0}
.mini{position:absolute;left:0;right:0;top:67%;text-align:center;font:800 70px/1.1 Body,sans-serif;letter-spacing:-.01em;color:#fff;visibility:hidden;text-shadow:0 5px 0 #020714,0 0 14px #020714,0 0 34px rgba(0,4,20,.9);-webkit-text-stroke:10px #020714;paint-order:stroke fill}.mini em{font-style:normal;color:#8fbaff}
#brand{position:absolute;left:0;right:0;top:19.5%;text-align:center;visibility:hidden}#brand img{width:350px}#brand small{display:block;margin-top:14px;font:660 34px/1.2 Body,sans-serif;color:#dbe6fa;text-shadow:0 2px 10px #000}#note{position:absolute;left:0;right:0;text-align:center;font:800 58px/1.15 Body,sans-serif;color:#fff;opacity:0;padding:0 9%;text-wrap:balance;-webkit-text-stroke:9px #020714;paint-order:stroke fill;text-shadow:0 0 24px #020714}#top{position:absolute;inset:0;opacity:0;background:linear-gradient(rgba(0,3,14,.8),rgba(0,3,14,.6) 25%,transparent 40%)}`; document.head.append(css);
$("#shade").insertAdjacentHTML("beforebegin", `<canvas id="glow" width="270" height="480"></canvas>`); $("#caps").insertAdjacentHTML("beforebegin", `<div id="top"></div><div id="note"></div>`); $("#caps").insertAdjacentHTML("afterend", `<div id="brand"><img src="/marketing/studio/logo.svg" alt="AutomateCo"><small>AI receptionist for Chicago HVAC shops</small></div><div id="white"></div>`);
const { curly } = window.PARTS, minis = [];
for (const l of T.lines) { let part = [], len = 0; const out = []; for (const w of l.words) { const s = w[1].replace(/\*/g, ""); if (part.length && (len + s.length > 13 || part.length >= 3)) { out.push(part); part = []; len = 0; } part.push(w); len += s.length + 1; if (/[.,?!]$/.test(s)) { out.push(part); part = []; len = 0; } } if (part.length) out.push(part); for (const p of out) { const el = document.createElement("div"); el.className = "mini"; el.innerHTML = curly(p.map((w) => (/^\*/.test(w[1]) ? `<em>${w[1].slice(1)}</em>` : w[1])).join(" ")); $("#caps").append(el); minis.push({ el, from: p[0][0] - .03, last: l.end }); } }
minis.forEach((m, i) => { m.to = Math.min(minis[i + 1]?.from ?? 1e9, m.last + .55); }); if (minis[0].from < .35) minis[0].from = -1;
export const FX = { white: 0, look: "saturate(1.22) contrast(1.16)", glow: 1 };   // a scene may change these each frame
export const text = (s, k, top = 24) => { const n = $("#note"); if (n.dataset.s !== s) { n.dataset.s = s; n.innerHTML = curly(s); } n.style.opacity = k; n.style.top = `${top}%`; };
export const word = (n, w) => { const l = T.lines[n]; return l.words[w]?.[0] ?? l.end; };   // when that word of that line is said
export async function play(draw) {
  const go = window.go; window.go = null; const G = $("#glow").getContext("2d"), gl = $("#gl");
  await kitStart((t) => { FX.white = 0; FX.glow = 1; draw(t); window.LOOKS = FX.look; }, { example: T.book ? [T.eg ?? T.book, 1e9] : [0, 0] }); const inner = window.frame;
  window.frame = (t) => {
    inner(t); G.globalCompositeOperation = "copy"; G.filter = "blur(5px) brightness(.95) contrast(1.75)"; G.drawImage(gl, 0, 0, 270, 480); G.globalCompositeOperation = "lighter"; G.filter = "blur(16px) brightness(.8) contrast(1.7)"; G.drawImage(gl, 0, 0, 270, 480); G.filter = "none"; $("#glow").style.opacity = .5 * FX.glow;
    for (const m of minis) { const on = t >= m.from && t < m.to; m.el.style.visibility = on ? "visible" : "hidden"; if (on) m.el.style.transform = `scale(${mix(.86, 1, 1 - (1 - clamp((t - m.from) / .12)) ** 3).toFixed(3)})`; }
    if (T.title) { const [s, end] = T.title; text(s, 1 - ease(t, end - .2, end), 15.5); }
    const b = T.book ? ease(t, T.book + .1, T.book + .5) : 0; $("#brand").style.visibility = b > 0 ? "visible" : "hidden"; $("#brand").style.opacity = b; $("#top").style.opacity = Math.max(b, T.title ? .8 * (1 - ease(t, T.title[1] - .2, T.title[1])) : 0); $("#white").style.opacity = FX.white;
  };
  go();
}

// ---------- small shared effects
export function burst(n = 60, seed = 5, color = "#a9ccff", size = .07, parent = scene) {   // go(u, speed, gravity): bits flying from its place, u seconds after it goes off
  const q = rand(seed), m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(size * .62, 1), lit(color, 1.5, { transparent: true }), n), d = new THREE.Object3D(), s = Array.from({ length: n }, () => { const f = q() * 6.283, e = .25 + q() * 1.2; return [Math.cos(f) * Math.cos(e), Math.sin(e), Math.sin(f) * Math.cos(e), .35 + q()]; }); m.frustumCulled = false; parent.add(m);
  m.go = (u, speed = 4, gravity = 6, life = 1.4) => { m.visible = u > 0 && u < life; if (!m.visible) return; s.forEach(([x, y, z, v], i) => { d.position.set(x * v * speed * u, Math.max(-.02, y * v * speed * u - gravity * u * u / 2), z * v * speed * u); d.scale.setScalar((1 - u / life) * (.5 + v)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; }; return m;
}
export function ripples(n = 4, color = "#7fb2ff", parent = scene, thick = .02) {            // go(t, size, every, k): rings going out from its place, flat on the ground until it's turned
  const g = group(parent), l = Array.from({ length: n }, () => add(new THREE.TorusGeometry(1, thick, 6, 72), lit(color, 1.6, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 0, 0], g, [Math.PI / 2, 0, 0]));
  g.go = (t, size, every = 1.2, k = 1) => l.forEach((m, i) => { const u = ((t / every + i / n) % 1 + 1) % 1; m.scale.setScalar(.02 + u * size); m.material.opacity = k * (1 - u) ** 1.5; m.visible = k > .01; }); return g;
}
export function snow(n = 500, box = 16, seed = 8) {
  const q = rand(seed), a = new Float32Array(n * 3), s = Array.from({ length: n }, () => [(q() - .5) * box, q() * box * .7, (q() - .5) * box, q()]), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, size: .11, color: "#dbe8ff", transparent: true, depthWrite: false })); p.frustumCulled = false; scene.add(p);
  p.go = (t) => { s.forEach(([x, y, z, v], i) => a.set([x + Math.sin(t * .8 + v * 9) * .4 + t * .5, ((y - t * (.9 + v)) % (box * .7) + box * .7) % (box * .7), z], i * 3)); g.attributes.position.needsUpdate = true; }; return p;
}
export function duck(size = 1, parent = scene) { const g = group(parent); prop("rubber_duck_toy", { size: 7 * size, tint: [1.1, 1.35, .55], parent: g }); return g; }   // one hides in every reel. size 1 is about a metre tall
export function furnace(parent = scene, at = [0, 0, 0]) { const g = group(parent, at); add(new THREE.BoxGeometry(1, 1.9, .9), mat("#c3d0e6", { rim: .3, rough: .5 }), [0, .95 + .42, 0], g); for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(.72, .045, .03), mat("#33456f", { rim: 0 }), [0, .8 + i * .1, .46], g); g.fire = add(new THREE.BoxGeometry(.72, .5, .01), lit("#3f86ff", 1.2), [0, 1.03, .452], g); add(new THREE.BoxGeometry(.3, .16, .03), mat("#1f55d6"), [.24, 1.9, .46], g); add(new THREE.CylinderGeometry(.2, .2, 2.4, 16), mat("#8fa1c4", { rim: .4 }), [0, 3.4, 0], g); for (const x of [-.42, .42]) for (const z of [-.36, .36]) add(new THREE.BoxGeometry(.1, .44, .1), mat("#33456f"), [x, .21, z], g); return g; }
export function wrench(parent = scene, size = 1) {
  const s = new THREE.Shape(); s.moveTo(-.05, -.5); s.lineTo(.05, -.5); s.lineTo(.05, .32); s.quadraticCurveTo(.2, .4, .2, .58); s.lineTo(.13, .78); s.lineTo(.08, .74); s.lineTo(.08, .56); s.lineTo(-.08, .56); s.lineTo(-.08, .74); s.lineTo(-.13, .78); s.lineTo(-.2, .58); s.quadraticCurveTo(-.2, .4, -.05, .32); s.closePath();
  const g = group(parent), geo = new THREE.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 3 }); geo.translate(0, -.1, -.03); add(geo, mat("#dbe6fb", { rim: 1.4, rough: .3, glow: .16 }), [0, 0, 0], g); add(new THREE.TorusGeometry(.085, .035, 8, 20), mat("#dbe6fb", { rim: 1.2, glow: .16 }), [0, -.66, 0], g); g.scale.setScalar(size); return g;
}
export const show = (t, list) => list.forEach(([g, a, b]) => { g.visible = t >= a && t < b; });
