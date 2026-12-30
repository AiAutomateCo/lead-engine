import { T, THREE, scene, prop, phone, card, box, lamp, shoot, hook, captions, start, buzzing, ease, clamp, spring, $ } from "../kit.js"; import { bench, carton } from "../sets.js";
const L = bench({ warm: 8 }), desk = new THREE.Group(), out = new THREE.Group(); scene.add(desk, out);
const duck = prop("rubber_duck_toy", { at: [.03, 0, -.12], turn: -.12, size: .8, tint: [1.05, 1.3, .5], parent: desk }), p = phone({ at: [-.105, .0, .075], turn: .22, lean: -.24, parent: desk });
box(.15, .012, .2, { at: [.24, .006, -.02], color: "#e9e2cf", rough: .95, r: .001, parent: desk }).rotation.y = -.3; prop("potted_plant_04", { at: [-.24, 0, -.3], size: .8, parent: desk });
const plate = new THREE.Group(); plate.position.set(.075, 0, .09); plate.rotation.y = -.05; desk.add(plate); box(.17, .046, .022, { at: [0, .023, 0], color: "#10151f", metal: .6, rough: .35, parent: plate });
card(.158, .036, 790, (g, w, h) => { g.fillStyle = "#c9d1dc"; g.fillRect(0, 0, w, h); g.fillStyle = "#0a1226"; g.textAlign = "center"; g.font = "780 92px Display"; g.fillText("FRONT DESK", w / 2, h * .69); }, { at: [0, .023, .0116], parent: plate, rough: .4 });
// later: the box he leaves with
const c = carton(.34, .27, .17, out); c.position.set(0, 0, -.05); c.rotation.y = -.25; const duck2 = prop("rubber_duck_toy", { at: [-.05, .02, -.05], turn: .35, size: .78, tint: [1.05, 1.3, .5], parent: out }); prop("potted_plant_04", { at: [.12, .05, -.08], size: .95, parent: out });
hook("We hired a <em>new guy</em> to answer the phones.", T.lines[0].start - .1); captions(); $("#tag .say").textContent = "Our AI picks up.";
const S = [{ t: 0, from: [.04, .27, 1.2], to: [.012, .185, 0], push: .05 }, { t: T.lines[1].start - .1, from: [.08, .22, .8], to: [.045, .205, -.08], cut: true, push: .1 }, { t: T.missed, from: [-.02, .15, .56], to: [-.1, .12, .06], cut: true, push: .1 }, { t: T.lines[2].end + .15, from: [.05, .24, .78], to: [.03, .22, -.08], cut: true, push: .1 }, { t: T.fired, from: [-.05, .46, 1.3], to: [0, .2, -.05], cut: true, push: .1 }];
start((t) => {
  const k = buzzing(t), gone = t >= T.fired; desk.visible = !gone; out.visible = gone; p.rattle(t, k, 1.4); t < T.quiet ? p.show("ring", t, { k }) : t < T.missed ? p.show("off", t) : p.show("missed", t, { n: 14, u: t - T.missed });
  const u = t - T.fired, hop = u > 0 ? Math.exp(-u * 7) * Math.abs(Math.sin(u * 16)) : 0; duck2.position.y = .02 + .035 * hop; duck2.rotation.z = .05 * hop; shoot(t, S);
});
