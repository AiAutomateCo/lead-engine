import { T, THREE, scene, person, mat, lit, add, group, house, streetlight, stars, fog, phone, duck, burst, snow, fly, play, FX, word, buzzing, talking, clamp, mix, ease, spring, blend, SHRUG, show, V, halo, fill, sky, rand } from "../world.js";
import { B as Bx, C, Q, sign, warm, room, windowOn, lampOn, chair, SIT, moustache, glasses, faceEyes, zzz } from "../shop.js";
stars(900); fog(14, 70); sky.intensity = .8; fill.intensity = 1.0;
// the front office: his desk in front, the door behind her
const O = group(), rm = room({ w: 7, d: 8, h: 5, back: false }); O.add(rm); const wallM = mat("#35508f", { rim: 0, rough: 1 });
for (const [w, h, x, y] of [[2.9, 5, -2.05, 2.5], [2.9, 5, 2.05, 2.5], [1.2, 2.66, 0, 3.67]]) add(Bx(w, h, .1), wallM, [x, y, -4], O); const win = windowOn(O, [-2.05, 1.75, -3.98]), win2 = windowOn(O, [2.05, 1.75, -3.98]); for (const w of [win, win2]) w.glass.material = lit("#2b4c9c", 1);
sign(1.1, .3, "HEATING & COOLING", { size: .42, at: [0, 2.72, -3.93], parent: O }); const door = group(O, [-.6, 0, -3.96]); add(Bx(1.2, 2.32, .06), mat("#4f74c9"), [.6, 1.16, 0], door); add(new THREE.PlaneGeometry(.8, 1.1), lit("#2b4c9c", 1), [.6, 1.5, .04], door); add(Q(.045, 12), mat("#e8c46a"), [1.08, 1.02, .07], door);
const yard = group(O); add(new THREE.PlaneGeometry(90, 90), mat("#8ea2cf", { rim: 0, rough: 1 }), [0, -.07, -49], yard, [-Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) house((i - 2) * 9, -17, 0, { parent: yard, seed: i + 4 }); streetlight(1.7, -7.5, -1, yard); const sn = snow(520, 15); 
const desk = group(O, [0, 0, 0]); add(Bx(2.0, .07, .8), mat("#a8703c"), [0, .74, 0], desk); add(Bx(1.86, .7, .05), mat("#7a4d28"), [0, .37, -.34], desk); for (const x of [-.94, .94]) add(Bx(.06, .72, .74), mat("#7a4d28"), [x, .36, 0], desk);
const lamp = lampOn(desk, [.78, .775, -.12]); const plate = group(desk, [.42, .775, .3]); add(Bx(.52, .17, .06), mat("#8a5a2c"), [0, .085, 0], plate); sign(.48, .14, "GARY", { size: .62, at: [0, .087, .034], parent: plate, sub: "VOICEMAIL" }); const plate2 = sign(.48, .14, "GARY", { size: .62, at: [0, .087, -.034], parent: plate, sub: "VOICEMAIL", turn: [0, Math.PI, 0] });
const mug = add(C(.05, .11), mat("#dfe8f7"), [-.42, .83, .2], desk); const dk = duck(.13, desk); dk.position.set(-.8, .775, .05); dk.rotation.y = -.3;
// Gary faces the door, so his back is to the open side. He's turned round for his close-up
const gary = person({ kind: "man", shirt: "#9a8f5c", trousers: "#4a3f33", hair: "#b9bcc6", parent: O }), eyes = faceEyes(gary, .028); moustache(gary, "#a4a7b1"); { const h = gary.J.head.children[1]; h.scale.set(1.04, .62, .8); h.position.set(0, -.015, -.045); for (const s of [-1, 1]) add(new THREE.CapsuleGeometry(.014, .035, 4, 8), mat("#a4a7b1"), [s * .055, .075, .128], gary.J.head, [0, 0, s * -1.35]); } const tie = add(Bx(.055, .3, .02), mat("#b23a3a"), [0, .27, .15], gary.J.chest); const ch = chair(O), zs = zzz(O); const beepLight = add(Q(.03, 14), lit("#ff3b30", 2.2), [0, .185, .02], gary.J.head), bh = halo(.7, "#ff3b30", gary.J.head, [0, .21, .02], 0);
const she = person({ kind: "caller", shirt: "#d0527e", trousers: "#46557f", hair: "#5b3320", parent: O }); const scarf = add(new THREE.TorusGeometry(.11, .045, 8, 20), mat("#ffcf5a"), [0, .06, 0], she.J.neck, [Math.PI / 2, 0, 0]); const sheEyes = faceEyes(she, .026);
const boss = person({ parent: O }), bossEyes = faceEyes(boss, .026); const cold = warm([0, 2.4, -3], 0, O, "#7fb0ff"), l1 = warm([-.6, 2.7, 1.6], 11, O), l2 = warm([2.4, 2.6, -1.6], 9, O);
const big = phone(4.1, { lean: -.12 }); big.position.set(.15, .775, .12); const nightcap = group(gary.J.head, [0, .1, -.02]); add(new THREE.ConeGeometry(.15, .36, 18), mat("#3f7be0"), [0, .16, -.03], nightcap, [-.35, 0, 0]); add(Q(.05, 12), mat("#fff"), [0, .33, -.1], nightcap); add(new THREE.TorusGeometry(.135, .035, 8, 24), mat("#fff"), [0, 0, 0], nightcap, [Math.PI / 2, 0, 0]);
const blanket = group(O); for (let i = 0; i < 6; i++) { const m = mat(i % 2 ? "#f0e2c4" : "#c2413f", { rough: 1 }), x = (i - 2.5) * .125; add(new THREE.CapsuleGeometry(.066, .46, 4, 10), m, [x, 0, 0], blanket, [Math.PI / 2, 0, 0]); add(new THREE.CapsuleGeometry(.066, .3, 4, 10), m, [x, -.17, .27], blanket); }
const IN = T.in, EYE = T.eye, BP = T.beep, SL = T.sleep, FI = T.fired, B = T.book, D = T.ding, N = T.night, END = T.stop; show(0, []);
const HANDS = { armL: [.62, -.12, 1.05], armR: [.62, -.12, 1.05] }, ASLEEP = { ...SIT, chest: [.84, 0, 0], head: [.5, .5, 0], armL: [2.4, .1, .05], armR: [2.4, .1, .05] }, HUG = { armL: [.75, -.5, 1.9], armR: [.75, -.5, 1.9], chest: [.12, 0, 0] };
play((t) => {
  sn.go(t); sn.visible = t >= IN && t < IN + 1.5 || t >= N; const inn = t >= IN, close = t < IN; const seat = (z = -.0) => { };
  // Gary
  let gz = .72, gx = 0, ry = Math.PI, pose; eyes(0, 0, 0); const look = ease(t, .5, 1.1);
  if (close) { gz = -.72; ry = 0; pose = blend({ ...SIT, ...HANDS, head: [.2, -.5, 0] }, { ...SIT, ...HANDS, head: [0, .12, .04] }, look); const bl = Math.abs(t - 1.75) < .09 ? 0 : 1; eyes(mix(.35, .78, look) * bl, mix(-.6, 0, look), 0); }
  else if (t < BP) { const k = ease(t, EYE, BP - .15); pose = blend({ ...SIT, ...HANDS, head: [-.12, 0, 0] }, { ...SIT, ...HANDS, chest: [.42, 0, 0], head: [-.5, 0, 0] }, k); eyes(mix(.6, 1.15, k), 0, .1); }
  else if (t < SL) { pose = { ...SIT, ...HANDS, chest: [.42, 0, 0], head: [-.46, 0, 0] }; eyes(1.15, 0, .1); }
  else if (t < FI) { const k = clamp((t - SL - .18) / .3) ** 2.4, b = .06 * Math.exp(-(t - SL - .5) * 9) * (t > SL + .5 ? 1 : 0); pose = blend({ ...SIT, ...HANDS, chest: [.42, 0, 0], head: [-.46, 0, 0] }, { ...ASLEEP, chest: [.84 - b * 2, 0, 0] }, k); eyes(k > .15 ? 0 : 1, 0, 0); }
  else if (t < B) { const u = t - FI; gx = mix(-.1, 2.5, clamp(u / 2) ** 1.5); gz = 1.5; ry = Math.PI / 2 + .1 * Math.sin(u * 9); pose = { ...SIT, chest: [-.28, 0, 0], head: [-.45, .1, .35 + .08 * Math.sin(u * 14)], armL: [0, .35, .1], armR: [0, .35, .1] }; }
  else { gx = 0; gz = .1; ry = .0; pose = { ...SIT, chest: [-.12, 0, 0], head: [.12, .1, .38 + .03 * Math.sin(t * 2.2)], armL: [.55, -.1, 1.2], armR: [.55, -.1, 1.2] }; }
  const outside = t >= N; gary.visible = t < B || outside; ch.visible = gary.visible; gary.pose(pose); gary.position.set(gx, 0, gz); gary.rotation.y = ry; ch.position.set(gx, 0, gz).add(V(-Math.sin(ry) * .02, 0, -Math.cos(ry) * .02)); ch.rotation.y = ry;
  const on = t >= BP && t < SL - .1; beepLight.visible = on; beepLight.scale.setScalar(Math.max(.01, spring((t - BP) * 2.4))); bh.material.opacity = on ? 1 : 0; bh.visible = on; tie.visible = true;
  nightcap.visible = blanket.visible = outside; zs(t, t > SL + .7 && t < FI || outside ? 1 : 0);
  O.children.forEach((o) => { if (o.isSprite) { const h = gary.J.head.getWorldPosition(V(0, 0, 0)); o.position.add(V(h.x, h.y, h.z)); } });
  // the customer
  const come = ease(t, IN + .15, IN + 1.25), sw = Math.sin(t * 9) * (1 - ease(t, IN + 1, IN + 1.25)), shake = .035 * Math.sin(t * 46); she.visible = inn && t < N; she.position.set(.12, 0, mix(-4.7, -1.05, come)); she.rotation.y = 0;
  const walk = { ...HUG, legL: [sw * .6, Math.max(0, -sw) * .6], legR: [-sw * .6, Math.max(0, sw) * .6] }; sheEyes(Math.abs((t * .37 % 1) - .5) < .02 ? 0 : 1, 0, 0);
  she.pose(t < SL ? { ...walk, chest: [.12, shake, shake], head: [.05, shake * 2, 0] } : t < FI ? blend(HUG, { ...SHRUG, head: [.25, 0, .15] }, ease(t, SL + .7, SL + 1.1)) : t < B ? { head: [0, .9 * ease(t, FI + .3, FI + 1.1), 0] } : blend({ armL: [.4, .1, 1.2], armR: [.4, .1, 1.2], head: [.3, 0, 0] }, { armL: [.2, .25, .5], armR: [1.9, .5, 1.3], head: [-.02, 0, .1] }, ease(t, D + .1, D + .5))); if (t >= B) she.position.set(-.42, 0, -1.0);
  door.rotation.y = inn ? -1.75 * ease(t, IN - .05, IN + .4) * (1 - ease(t, IN + 1.4, IN + 2)) * -1 : 0; cold.intensity = 14 * ease(t, IN, IN + .3) * (1 - ease(t, IN + 1.4, IN + 2));
  boss.visible = t >= FI && t < B; const ru = t - FI, st = Math.sin(ru * 13); boss.position.set(gx - .95, 0, 1.5); boss.rotation.y = Math.PI / 2; boss.pose({ armL: [1.0, .03, .2], armR: [1.0, .03, .2], chest: [.32, 0, 0], legL: [st * .7, .35 - st * .3], legR: [-st * .7, .35 + st * .3], head: [-.2, 0, 0] }); bossEyes(1, .3, 0);
  // our AI on the desk
  big.visible = t >= B && t < N; if (big.visible) { t < D ? big.show("call", t, { name: "Our AI", from: B, k: .6 * talking(t), blue: true }) : big.show("text", t, { at: D, body: ["Furnace quit,", "tonight 6:30 PM."] }); const j = spring((t - B) * 1.6); big.scale.setScalar(4.1 * Math.max(.01, j)); }
  plate.visible = lamp.visible = mug.visible = true; plate.visible = t < FI || t >= N; plate.position.x = t >= SL && t < FI ? .64 : .42; rm.visible = desk.visible = win.visible = win2.visible = !outside;
  if (outside) { O.children.forEach((o) => { if (o !== yard && o !== gary && o !== ch && !o.isSprite && o !== blanket && !o.isLight) o.visible = false; }); gary.position.set(.35, 0, -7.0); ch.position.copy(gary.position); blanket.position.set(.35, .6, -6.72); gary.rotation.y = ch.rotation.y = 0; const h = gary.J.head.getWorldPosition(V(0, 0, 0)); zs(t, 1); O.children.forEach((o) => { if (o.isSprite) o.position.add(h); }); duckOut(true); } else { O.children.forEach((o) => { if (o.isMesh && o !== blanket) o.visible = true; }); door.visible = true; duckOut(false); }
  l1.intensity = outside ? 0 : 11; l2.intensity = outside ? 0 : 9; yl.intensity = outside ? 16 : 0;
  fly(t, [{ t: 0, from: [.62, 1.42, 1.75], to: [.06, 1.13, -.72], fov: 42 }, { t: IN, from: [.2, 1.32, 1.1], to: [.04, 1.17, -.72], fov: 42 },
    { t: IN, cut: 1, from: [.95, 1.95, 2.5], to: [.05, 1.1, -2.2], fov: 48 }, { t: EYE, from: [.75, 1.75, 2.0], to: [.02, 1.12, -1.4], fov: 48 },
    { t: EYE, cut: 1, from: [-3.35, 1.5, -.2], to: [.1, 1.14, -.2], fov: 64 }, { t: BP - .3, from: [-3.0, 1.42, -.2], to: [.05, 1.2, -.12], fov: 54 }, 
    { t: BP - .3, cut: 1, from: [-.02, 1.27, -.62], to: [0, 1.235, .4], fov: 34 }, { t: SL, from: [0, 1.26, -.42], to: [0, 1.23, .4], fov: 34 },
    { t: SL, cut: 1, from: [-2.05, 1.65, 1.0], to: [.08, .98, -.25], fov: 50 }, { t: FI, from: [-1.75, 1.5, .75], to: [.05, 1.0, -.2], fov: 48 },
    { t: FI, cut: 1, from: [.4, 1.55, 5.4], to: [-.62, .95, 0], fov: 46 }, { t: B, from: [2.1, 1.5, 5.3], to: [1.3, .95, 0], fov: 46 },
    { t: B, cut: 1, from: [.3, 1.62, 2.5], to: [-.05, 1.3, -.3], fov: 46 }, { t: N, from: [.2, 1.5, 1.95], to: [-.02, 1.27, -.3], fov: 46 },
    { t: N, cut: 1, from: [.7, 1.25, -4.4], to: [.35, 1.05, -7], fov: 46 }, { t: END, from: [1.3, 1.9, -2.6], to: [.4, 1.5, -7], fov: 50 }]);
  FX.white = t >= B ? .45 * Math.exp(-(t - B) * 8) : 0;
});
const yl = warm([1.2, 3.4, -5.6], 0, O, "#ffb866", 10), od = duck(.24, O); od.position.set(.95, 0, -6.5); od.rotation.y = -.4; function duckOut(k) { od.visible = k; dk.visible = !k; }
