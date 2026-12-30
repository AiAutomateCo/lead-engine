// The three rooms the reels share: a work bench, a desk and a concrete floor.
import { air, surface, lamp, box, scene, THREE } from "./kit.js";
export function bench({ warm = 7, env = .3, hdr = "machine_shop_01", wall = -.75, tone = "#c9a27e" } = {}) {
  air(hdr, env); surface("wooden_planks", 3, 2, 2.2, { at: [0, 0, -.1], color: tone }); surface("soft_brick", 4, 2.4, 4.6, { at: [0, .9, wall], tilt: [0, 0, 0], color: "#78839a" });
  return { key: lamp({ at: [.75, 1.15, .55], to: [0, .1, -.05], power: warm, angle: .55 }), rim: lamp({ at: [-.9, .8, -.45], to: [0, .1, 0], color: "#5b8dff", power: 3.2, angle: .6, shadow: false }) };
}
export function floor({ warm = 9, env = .3, wall = -1.1 } = {}) {
  air("garage", env); surface("concrete_floor_worn_001", 5, 4, 2.4, { at: [0, 0, 0], color: "#b7bcc6" }); surface("soft_brick", 5, 3, 5, { at: [0, 1.4, wall], tilt: [0, 0, 0], color: "#78839a" });
  return { key: lamp({ at: [.9, 1.7, 1], to: [0, .3, 0], power: warm, angle: .75 }), rim: lamp({ at: [-1.2, 1, -.6], to: [0, .15, 0], color: "#5b8dff", power: 5, angle: .6, shadow: false }) };
}
// An open cardboard box, w wide and h tall, flaps folded out
export function carton(w, d, h, parent = scene) {
  const g = new THREE.Group(), c = { color: "#a97b4c", rough: .95, r: .001, parent: g }; parent.add(g); box(w, .004, d, { ...c, at: [0, .003, 0] });
  for (const s of [-1, 1]) { box(w, h, .004, { ...c, at: [0, h / 2, s * d / 2] }); box(.004, h, d, { ...c, at: [s * w / 2, h / 2, 0] }); const f = box(w, d * .42, .003, { ...c, at: [0, h - .012, s * (d / 2 + d * .19)] }); f.rotation.x = s * 1.95; const e = box(d * .42, d * .96, .003, { ...c, at: [s * (w / 2 + d * .18), h - .02, 0] }); e.rotation.set(Math.PI / 2, s * .42, 0); }
  return g;
}
