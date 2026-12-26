// The 3D stage: 168 metal blades, one for every hour in a week (7 rings of 24).
//
//   ring  → the hero turbine, which "rings" like a phone
//   week  → the same blades unrolled flat into 7 days × 24 hours
//   wave  → the same blades standing up as the voice on the call
//
// Each formation is pinned to a DOM element marked data-anchor="hero|week|wave|close",
// so CSS decides where things sit and the scene follows. Sections marked data-solid cover
// the stage; the formation changes, and drawing stops, while one of them fills the screen.
// Positions are measured on ScrollTrigger refresh, never while scrolling.

import {
  AmbientLight, BackSide, Color, DirectionalLight, DynamicDrawUsage, Euler, InstancedBufferAttribute, InstancedMesh,
  AdditiveBlending, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, PointLight, Quaternion, Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3,
  ShaderChunk, WebGLRenderer, TextureLoader,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { gsap, ScrollTrigger } from "../gsap";
import { bus, clamp01, isOpen } from "./bus";

const DAYS = 7;
const HOURS = 24;
const COUNT = DAYS * HOURS;
const TAU = Math.PI * 2;
const UNIT = 100; // px per world unit
const FOV = 28;

const DARK_STEEL = new Color("#5f9ffb");
const LIGHT_STEEL = new Color("#3f86f5");
const DARK_SILVER = new Color("#7d8898");
const LIGHT_SILVER = new Color("#828c9a");
const SILVER = new Color();
const BLACK = new Color("#1e232c"); // black chrome

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const bump = (x, w) => Math.exp(-(x * x) / (w * w));

// A photo studio for the metal to reflect: soft boxes in a dark blue room, or a black one.
function studio(renderer, mono) {
  const room = new Scene();
  room.add(
    new Mesh(
      new SphereGeometry(20, 32, 16),
      new ShaderMaterial({
        side: BackSide,
        vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
        fragmentShader: mono
          ? "varying vec3 p; void main(){ float h = p.y*.5+.5; gl_FragColor = vec4(vec3(.94,.98,1.05)*(mix(.012,.10,smoothstep(.2,.6,h)) + .34*smoothstep(.6,1.,h)),1.); }"
          : "varying vec3 p; void main(){ float h = p.y*.5+.5; vec3 c = mix(vec3(.012,.022,.045), vec3(.055,.115,.215), smoothstep(.2,.6,h)); c = mix(c, vec3(.30,.44,.66), smoothstep(.6,1.,h)); gl_FragColor = vec4(c,1.); }",
      }),
    ),
  );
  const box = (color, power, w, h, pos) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    m.material.side = 2;
    room.add(m);
  };
  box("#ffffff", 13, 3.2, 12, [-9, 4, 7]);
  box("#dcebff", 9, 9, 2, [2, 11, 4]);
  box("#ffffff", 7, 1.2, 14, [10, 1, 5]);
  box(mono ? "#c3cad4" : "#6ea6f5", 4, 8, 4, [5, -9, 6]);
  box("#cfe3ff", 2.4, 1.6, 9, [-2.5, 1, 14]);
  box("#cfe3ff", 1.6, 1, 9, [3.5, 0, 14]);
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.025).texture;
  pmrem.dispose();
  return env;
}

// Brushed blue sheet metal, lit by a tall soft band that leans toward the pointer.
const BACKDROP = {
  vertexShader: "varying vec2 v; void main(){ v = position.xy*.5+.5; gl_Position = vec4(position.xy, 1., 1.); }",
  fragmentShader: `
    precision highp float;
    varying vec2 v; uniform vec2 uRes; uniform float uX; uniform float uNight; uniform float uWarm; uniform float uLight;
    float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
    float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
    void main(){
      vec2 px = v*uRes;
      vec3 top = mix(vec3(.007,.013,.034), vec3(.005,.009,.022), uNight);
      vec3 low = mix(vec3(.036,.170,.500), vec3(.016,.062,.190), uNight);
      top = mix(top, vec3(.455,.495,.550), uLight); low = mix(low, vec3(.590,.628,.680), uLight);
      vec3 c = mix(low, top, smoothstep(0., .95, v.y));
      float a = uRes.x/uRes.y;
      float d = (v.x - uX) + (v.y-.5)*.16;
      float band = exp(-d*d*9.)*.55 + exp(-pow(d+.62,2.)*26.)*.30 + exp(-pow(d-.55,2.)*40.)*.22;
      float row = h1(floor(px.y*.9))*.6 + h1(floor(px.y*.45)+91.)*.4;
      float streak = n1(px.x*.004 + row*180.)*.6 + n1(px.x*.02 + row*60.)*.4;
      float grain = mix(.80, 1.20, streak);
      c *= mix(1., grain, mix(.24, .20, uLight));
      c += mix(vec3(.10,.34,.78)*mix(.62,.36,uNight), vec3(.25,.24,.225), uLight)*band*grain;
      c += vec3(.20,.25,.34)*uWarm*exp(-pow(v.y*2.4,2.))*mix(.35,.12,uLight);
      gl_FragColor = vec4(c,1.);
    }`,
};

// The black look: the same stage, with a rendered Chicago (public/chicago*.webp) in place of the sheet metal.
// Phones and tablets show that picture with plain CSS instead (app/black.css) and draw only the blades here.
// chicago-depth.webp says how near each part is, so the city shifts in depth with the pointer and the scroll.
const CITY = {
  vertexShader: BACKDROP.vertexShader,
  fragmentShader: `
    precision highp float;
    varying vec2 v; uniform vec2 uRes; uniform float uNight; uniform sampler2D uCity; uniform sampler2D uDepth; uniform float uOn; uniform vec2 uShift; uniform vec2 uFocus; uniform float uImg; uniform float uMono;
    void main(){
      float a = uRes.x/uRes.y;
      vec2 s = (a > uImg ? vec2(1., uImg/a) : vec2(a/uImg, 1.))*.94;
      vec2 p = clamp(uFocus, s*.5+.03, 1.-s*.5-.03) + (v-.5)*s;
      vec2 q = p;
      for (int i=0;i<4;i++) q = p - uShift*(texture2D(uDepth, q).r - .35);
      vec3 c = texture2D(uCity, q).rgb*mix(1., .295, uNight)*uOn;
      c *= mix(.34, 1., smoothstep(.40, .55, v.y)); // the lake stays dark behind the words, without dimming the ring
      float g = dot(c, vec3(.34, .46, .20)); // black and white, with the glow in the sky taken down to black
      c = mix(c, vec3(.94, .98, 1.05)*max(0., g - .018)*1.25, uMono);
      gl_FragColor = vec4(c, 1.);
    }`,
};
const LOOKS = {
  black: { steel: "#2a62ea", silver: "#5f6978", black: "#12151b", shine: 1.75 },
  // black chrome in place of the blue, and one band of blue in place of the black
  onyx: { steel: "#26272a", silver: "#8d97a5", black: "#1c50d8", shine: 1.9, mono: true },
};

export function createStage(canvas, { reduced = false, look, shade: dimmer, onReady } = {}) {
  const skin = LOOKS[look];
  const touch = window.matchMedia("(pointer: coarse)").matches; // phones and tablets get the lighter version
  const flat = touch && !!skin; // the city is a plain picture behind a see-through canvas
  document.documentElement.classList.toggle("stage-flat", flat);
  const darkSteel = skin ? new Color(skin.steel) : DARK_STEEL;
  const darkSilver = skin ? new Color(skin.silver) : DARK_SILVER;
  const jetBlack = skin ? new Color(skin.black) : BLACK;
  const renderer = new WebGLRenderer({ canvas, antialias: !touch, alpha: flat, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const uLight = { value: bus.light ? 1 : 0 };
  const scene = new Scene();
  scene.environment = studio(renderer, skin?.mono);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);

  const back = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      ...(skin ? CITY : BACKDROP), depthTest: false, depthWrite: false,
      uniforms: { uCity: { value: null }, uDepth: { value: null }, uOn: { value: 0 }, uShift: { value: new Vector2() }, uFocus: { value: new Vector2(0.5, 0.5) }, uImg: { value: 16 / 9 }, uMono: { value: skin?.mono ? 1 : 0 }, uRes: { value: new Vector2(1, 1) }, uX: { value: 0.6 }, uNight: { value: 0 }, uWarm: { value: 0 }, uLight },
    }),
  );
  back.renderOrder = -10;
  back.frustumCulled = false;
  if (!flat) scene.add(back);
  let cityOn = !skin || flat; // has the city finished loading?
  if (skin && !flat) {
    const load = new TextureLoader();
    const tall = window.innerWidth < window.innerHeight;
    Promise.all([load.loadAsync(tall ? "/chicago-tall-lit.webp" : "/chicago-lit.webp"), load.loadAsync(tall ? "/chicago-tall-depth.webp" : "/chicago-depth.webp")]).then(([city, depth]) => {
      const u = back.material.uniforms;
      u.uCity.value = city;
      u.uDepth.value = depth;
      u.uImg.value = city.image.width / city.image.height;
      back.material.uniforms.uOn.value = 1;
    }).catch(() => {}).finally(() => { cityOn = true; bus.dirty++; }); // without it the background stays black
  }

  // per-blade light: how bright, and whose hour it is (0 = yours, 1 = AutomateCo)
  const glow = new InstancedBufferAttribute(new Float32Array(COUNT), 1).setUsage(DynamicDrawUsage);
  const tone = new InstancedBufferAttribute(new Float32Array(COUNT), 1).setUsage(DynamicDrawUsage);
  const size = new InstancedBufferAttribute(new Float32Array(COUNT * 2), 2).setUsage(DynamicDrawUsage);

  const bladeGeo = new RoundedBoxGeometry(1, 1, 0.14, touch ? 1 : 3, 0.05);
  bladeGeo.setAttribute("aGlow", glow);
  bladeGeo.setAttribute("aTone", tone);
  const steel = new MeshStandardMaterial({ color: "#5f9ffb", metalness: 1, roughness: 0.19, envMapIntensity: skin?.shine ?? 1.3 });
  const shade = new InstancedBufferAttribute(new Float32Array(COUNT * 3).fill(1), 3).setUsage(DynamicDrawUsage);
  steel.onBeforeCompile = (s) => {
    s.uniforms.uLight = uLight;
    // bare metal shows almost no diffuse room light, so phones skip working it out
    if (touch) s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_maps>", ShaderChunk.lights_fragment_maps.replace("irradiance += getIBLIrradiance( geometryNormal );", ""));
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aGlow; attribute float aTone; varying float vGlow; varying float vTone; varying vec2 vP; varying float vFace;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = aGlow; vTone = aTone; vP = position.xy; vFace = smoothstep(.75,.98,abs(normal.z));");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uLight; varying float vGlow; varying float vTone; varying vec2 vP; varying float vFace;\nfloat hb(float n){ return fract(sin(n*91.7)*43758.5453); }")
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
         { vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); vec2 dux = dFdx(vP), duy = dFdy(vP);
           vec3 tx = normalize(dpx*duy.y - dpy*dux.y + 1e-7), ty = normalize(dpy*dux.x - dpx*duy.x + 1e-7);
           float det = dux.x*duy.y - dux.y*duy.x; float sg = det < 0. ? -1. : 1.;
           if (vFace > .01) normal = normalize(normal + (tx*vP.x*.62 + ty*vP.y*.30)*sg*vFace); }`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor += (hb(floor(vP.y*64.))-.5)*.12;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
         vec3 lamp = mix(mix(vec3(.10,.34,1.0), vec3(.02,.20,1.0), uLight), vec3(.10,.12,.15)*(1.-.75*uLight), vTone);
         float core = 1. - smoothstep(.15,.75,length(vP));
         totalEmissiveRadiance += lamp * vGlow * (.42 + .85*core);`,
      );
  };
  const blades = new InstancedMesh(bladeGeo, steel, COUNT);
  blades.instanceMatrix.setUsage(DynamicDrawUsage);
  blades.instanceColor = shade;
  blades.frustumCulled = false;
  scene.add(blades);

  // soft halo behind each lit blade (a cheap stand-in for bloom)
  const haloGeo = new PlaneGeometry(1, 1);
  haloGeo.setAttribute("aGlow", glow);
  haloGeo.setAttribute("aTone", tone);
  haloGeo.setAttribute("aSize", size);
  const halos = new InstancedMesh(
    haloGeo,
    new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true, uniforms: { uLight },
      vertexShader: `attribute float aGlow; attribute float aTone; attribute vec2 aSize; varying vec2 vUv2; varying float vG; varying float vT;
        void main(){ vUv2 = position.xy*2.; vG = aGlow; vT = aTone;
          vec4 c = modelViewMatrix * instanceMatrix * vec4(0.,0.,0.,1.); c.z -= .12; c.xy += position.xy*aSize; gl_Position = projectionMatrix*c; }`,
      fragmentShader: `uniform float uLight; varying vec2 vUv2; varying float vG; varying float vT;
        void main(){ float d = length(vUv2); float a = pow(max(0.,1.-d),2.2); vec3 c = mix(vec3(.35,.60,1.), vec3(.28,.33,.43), vT); gl_FragColor = vec4(c*a*vG*mix(.34,.07,uLight), 0.); }`,
    }),
    COUNT,
  );
  halos.instanceMatrix = blades.instanceMatrix;
  halos.frustumCulled = false;
  scene.add(halos);

  const key = new DirectionalLight("#eaf3ff", 2.2);
  key.position.set(-6, 8, 10);
  const lamp = new PointLight("#e4edff", 0, 0, 1.4);
  const torch = new PointLight("#dcecff", 0, 0, 1.5); // the visitor's pointer
  scene.add(key, lamp, new AmbientLight("#4b78b8", 0.2));
  if (!touch) scene.add(torch);

  // ── layout ──────────────────────────────────────────────────────────────
  const el = {};
  for (const n of document.querySelectorAll("[data-anchor]")) el[n.dataset.anchor] = n;
  const week = document.querySelector("[data-stage=week]");
  const at = {}; // anchor boxes in page pixels (the week's is relative to its sticky pin)
  const sec = {}; // sections, in page pixels

  let W = 1, H = 1, portrait = false;
  // (phones draw at 1.75 without edge smoothing: as clean on a small dense screen, and much lighter)
  // sharpness steps: the loop moves down one when the drawing can't keep up with 60 frames a second
  const STEPS = (touch ? [1.75, 1.4, 1.1] : [2, 1.5, 1.15, 1]).map((s) => Math.min(window.devicePixelRatio || 1, s));
  let step = 0;

  function resize() {
    // clientWidth/offsetHeight of the canvas box (100lvh) so mobile toolbars don't resize the scene
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(STEPS[step]);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.z = H / UNIT / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.updateProjectionMatrix();
    back.material.uniforms.uRes.value.set(W, H);
    if (sec.week) measure();
    bus.dirty++;
  }

  const span = (n) => {
    const r = n.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + window.scrollY, w: r.width, h: r.height };
  };
  function measure() {
    for (const n in el) at[n] = span(el[n]);
    const pin = span(week.firstElementChild);
    at.week.y -= pin.y;
    sec.week = { ...span(week), pin: pin.h };
    sec.call = span(document.querySelector("[data-stage=call]"));
    sec.solid = [...document.querySelectorAll("[data-solid]")].map(span);
    bus.dirty++;
  }
  const place = (b, top) => ({ x: (b.x - W / 2) / UNIT, y: (H / 2 - top - b.h / 2) / UNIT, w: b.w / UNIT, h: b.h / UNIT });

  // ── per-blade springs ───────────────────────────────────────────────────
  const flip = new Float32Array(COUNT);
  const lit = new Float32Array(COUNT);
  const who = new Float32Array(COUNT).fill(1);
  const near = new Float32Array(COUNT);
  const m = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, "ZYX"), pos = new Vector3(), scl = new Vector3();
  const pointer = { x: 99, y: 99, nx: 0, ny: 0, sx: 0, sy: 0 };
  const voice = { level: 0, tone: 1 };
  let time = 0, last = 0, born = 0, night = 0, dimmed = 0;

  function frame(now, dt) {
    const sy0 = window.scrollY;
    const vh = window.innerHeight;
    const past = (b) => b.y + b.h / 2 < sy0;
    const calling = past(sec.solid[0]) && !past(sec.solid[1]);
    const closing = past(sec.solid[1]);

    const wy = sec.week.y - sy0;
    const pinTop = wy > 0 ? wy : Math.min(0, wy + sec.week.h - sec.week.pin);
    let u = calling || closing ? 0 : clamp01(1 - (wy - vh * 0.04) / (vh * 0.86)); // ring → week
    let enter = clamp01(1 - (sec.call.y - sy0 - vh * 0.1) / (vh * 0.75)); // the wave opens from its middle
    if (reduced) { u = u > 0.5 ? 1 : 0; enter = 1; }

    const A = closing ? place(at.close, at.close.y - sy0) : place(at.hero, at.hero.y - sy0);
    const B = place(at.week, at.week.y + pinTop);
    const C = place(at.wave, at.wave.y - sy0);
    const R = A.w / 2;
    const rowLen = portrait ? B.h : B.w;
    const rowGap = (portrait ? B.w : B.h) / DAYS;
    const colGap = rowLen / HOURS;

    pointer.sx += (pointer.nx - pointer.sx) * Math.min(1, dt * 3);
    pointer.sy += (pointer.ny - pointer.sy) * Math.min(1, dt * 3);

    const ue = ease(u);
    const cx = calling ? C.x : lerp(A.x, B.x, ue);
    const cy = calling ? C.y : lerp(A.y, B.y, ue);
    blades.position.set(cx, cy, 0);
    const ringTilt = calling ? 0 : 1 - ue;
    blades.rotation.set(
      ringTilt * ((closing ? -0.62 : -0.42) - pointer.sy * 0.16),
      ringTilt * ((closing ? 0 : -0.44) + pointer.sx * 0.22),
      portrait && !calling ? (-Math.PI / 2) * ue : 0,
    );
    halos.position.copy(blades.position);
    halos.rotation.copy(blades.rotation);

    // the ring: two pulses that travel outward, every few seconds, or on demand
    const cyc = time % 5.2;
    const since = bus.ringAt > 0 ? (now - bus.ringAt) / 1000 : 99;
    const front = (t) => (t > 0 && t < 1.7 ? t / 1.15 : -9);
    const f1 = front(cyc - 0.6), f2 = front(cyc - 1.0), f3 = front(since), f4 = front(since - 0.32), f5 = front(since - 0.64);

    // voice level: quick attack, syllable-shaped
    const ringing = (time % 1.5) < 0.34 || ((time % 1.5) > 0.5 && (time % 1.5) < 0.84);
    const target = bus.voice === "ring" ? (ringing ? 0.9 : 0.06) : bus.voice ? 1 : 0.1;
    voice.level += (target - voice.level) * Math.min(1, dt * (target > voice.level ? 7 : 2.2));
    voice.tone += ((bus.voice === "ai" || !bus.voice ? 1 : 0) - voice.tone) * Math.min(1, dt * 7);
    const syll = 0.55 + 0.45 * Math.sin(time * 9.1) * Math.sin(time * 5.3 + 1.3);

    const { mine, theirs } = bus;
    const light = (uLight.value += ((bus.light ? 1 : 0) - uLight.value) * (reduced ? 1 : Math.min(1, dt * 12)));
    steel.color.lerpColors(darkSteel, LIGHT_STEEL, light);
    // blade colours are multiplied into the blue steel, so silver and black are divided by it
    const base = steel.color;
    SILVER.lerpColors(darkSilver, LIGHT_SILVER, light);
    const ag = [SILVER.r / base.r, SILVER.g / base.g, SILVER.b / base.b];
    const jet = [jetBlack.r / base.r, jetBlack.g / base.g, jetBlack.b / base.b];
    const hrs = bus.hours;
    const nMine = (hrs.close - hrs.open) * hrs.days;
    let iMine = 0, iTheirs = 0;
    const k6 = Math.min(1, dt * 7);
    const intro = reduced ? 99 : (now - born) / 1000;

    for (let d = 0; d < DAYS; d++) {
      const k = portrait ? DAYS - 1 - d : d; // stacking order, outermost / topmost first
      const rn = 1 - (k + 0.5) * (0.84 / DAYS); // radius, 0..1 of R
      const rad = rn * R;
      const ud = ease(clamp01(u * 1.3 - (k / DAYS) * 0.3));
      const bend = 1 - ud;
      const spin = Math.sin(time * 0.16 + k * 0.62) * 0.55;
      const len = lerp(TAU * rad, rowLen, ud);
      const top = lerp(rad, (3 - k) * rowGap, ud);
      const born01 = outExpo(clamp01((intro - 0.15 - (DAYS - 1 - k) * 0.09) / 1.5));

      for (let h = 0; h < HOURS; h++) {
        const i = d * HOURS + h;
        const s = (h + 0.5) / HOURS - 0.5;

        // ring ⇄ week: literally unbend each ring into a row
        const phi = TAU * bend * s + spin * bend;
        let x, y;
        if (bend > 0.002) {
          const rr = len / (TAU * bend);
          x = rr * Math.sin(phi);
          y = top - rr * (1 - Math.cos(phi));
        } else { x = len * s; y = top; }
        const wob = Math.sin(time * 0.9 + phi * 2 - k * 0.7);
        const pulse = bump(rn - f1, 0.13) * 0.8 + bump(rn - f2, 0.13) * 0.8 + (bump(rn - f3, 0.12) + bump(rn - f4, 0.12) + bump(rn - f5, 0.12)) * 1.15;
        let z = bend * (-(1 - rn) * R * 0.5 + pulse * R * 0.1);
        let rz = -phi;
        let ry = bend * (0.66 + wob * 0.1 - pulse * 0.75) + (1 - born01) * 2.4;
        let rx = bend * 0.34;
        let sx = lerp((TAU * rad * 1.2) / HOURS, colGap * 0.86, ud);
        let sy = lerp(((R * 0.84) / DAYS) * 1.04, rowGap * 0.86, ud);
        let sz = lerp(R * 0.16, Math.min(colGap, rowGap) * 0.9, ud);
        const grow = lerp(0.001, 1, born01);

        // whose hour is it, and is it lit yet?
        const open = isOpen(hrs, d, h);
        let on;
        if (open) on = iMine++ / nMine < mine - 0.0001;
        else on = iTheirs++ / (COUNT - nMine) < theirs - 0.0001;
        const kk = reduced ? 1 : k6;
        flip[i] += ((on ? 1 : 0) - flip[i]) * kk;
        lit[i] += ((on ? (open ? 0.7 : 0.78) : 0) - lit[i]) * kk;
        who[i] += ((open ? 0 : 1) - who[i]) * kk;

        rx += flip[i] * Math.PI * ud;
        z += Math.sin(clamp01(flip[i]) * Math.PI) * sy * 0.6 * ud + lit[i] * 0.05 * ud;

        const hearth = Math.exp(-(((rn - 0.2) / 0.22) ** 4)) * (0.7 + pulse * 0.55);
        const sh = calling ? 1 : lerp(closing ? 0.6 + 0.4 * light : 1, (skin?.mono ? 1.3 : 0.36) * (1 - lit[i] * 0.94), ud);
        let g = lerp(hearth + pulse * 0.2 + (closing ? 0.12 + 0.05 * wob : 0), lit[i], ud);
        let tn = lerp(rn < 0.4 || skin?.mono ? 1 : 0, who[i], ud); // the all-black ring glows silver

        // which metal: blue steel is yours. AutomateCo is silver in the dark theme and black chrome in the light one.
        // The ring wears all three: blue outside, one band of black, a silver core.
        const ours = who[i] * clamp01(lit[i] / 0.78);
        let silver = lerp(rn < 0.4 ? 1 : 0, Math.max(ours * (1 - light), light * (1 - clamp01(lit[i] / 0.7))), ud);
        let black = lerp(k === 4 ? 1 : 0, ours * light, ud);

        // wave: the 168 blades stand side by side and move with whoever is speaking
        if (calling) {
          const n = h * DAYS + d;
          const f = (n + 0.5) / COUNT - 0.5;
          const wi = ease(clamp01(enter * 1.5 - Math.abs(f)));
          const envl = Math.pow(Math.cos(f * Math.PI), 1.6);
          const a =
            0.5 + 0.5 * Math.sin(n * 0.42 - time * 7.5) * Math.sin(n * 0.13 + time * 3.1) +
            0.35 * Math.sin(n * 1.31 + time * 5.2);
          const amp = Math.max(0.035, 0.05 * envl + ((v) => v / (0.55 + v))(1.25 * envl * voice.level * syll * Math.abs(a) ** 1.4) * 1.25);
          const pitch = C.w / COUNT;
          x = f * C.w * lerp(0.7, 1, wi);
          y = 0;
          z = (1 - wi) * -2;
          rz = 0;
          ry = 0.5 + 0.35 * Math.sin(n * 0.12 + time * 0.8) + (1 - wi) * 2.6;
          rx = 0;
          sx = pitch * 0.62;
          sy = Math.max(0.001, C.h * amp * wi);
          sz = pitch * 3;
          g = voice.level * envl * (0.08 + 0.5 * Math.abs(a)) * (bus.voice ? 1 : 0.4) * wi * (1 + 1.3 * voice.tone);
          tn = voice.tone;
          silver = tn * (1 - light);
          black = tn * light;
        }
        g *= 1 - black;

        // blades lean toward the pointer
        const dx = x + cx - pointer.x, dy = y + cy - pointer.y;
        const reach = portrait && u > 0.5 ? 0 : bump(Math.hypot(dx, dy), 1.25) * (calling ? 0 : 1);
        near[i] += (reach - near[i]) * Math.min(1, dt * 8);
        z += near[i] * 0.28;
        ry += near[i] * dx * 0.35 * (0.4 + ud);
        rx -= near[i] * dy * 0.35 * ud;

        pos.set(x, y, z);
        q.setFromEuler(e.set(rx, ry, rz, "ZYX"));
        scl.set(sx * grow, sy * grow, sz * grow);
        blades.setMatrixAt(i, m.compose(pos, q, scl));
        const bright = calling ? 1 : lerp(1, 2.2, ud * light); // hours nobody covers yet stay clear of the black ones
        const blue = sh * (1 - silver) * (1 - black);
        for (let c = 0; c < 3; c++) shade.array[i * 3 + c] = blue + ag[c] * bright * silver * (1 - black) + jet[c] * black;
        glow.array[i] = g * grow;
        tone.array[i] = tn;
        const halo = g * grow > 0.012 ? 1 : 0; // a glow too faint to see isn't drawn
        size.array[i * 2] = (touch ? sx * 1.9 + 0.12 : sx * 2.4 + 0.22) * halo;
        size.array[i * 2 + 1] = (touch ? sy * 1.6 + 0.14 : sy * 1.7 + 0.3) * halo;
      }
    }
    blades.instanceMatrix.needsUpdate = shade.needsUpdate = glow.needsUpdate = tone.needsUpdate = size.needsUpdate = true;

    const heart = bump(cyc - 0.75, 0.35) + bump(cyc - 1.15, 0.35) + (since < 2 ? bump(since - 0.4, 0.5) * 1.6 : 0);
    lamp.position.set(cx, cy, -R * 0.12);
    lamp.intensity = (calling ? 0 : 1 - ue) * R * R * (closing ? 1.5 : 0.7 + heart * 1.2) * clamp01(intro / 1.6);

    torch.position.set(pointer.x, pointer.y, 1.7);
    torch.intensity += ((pointer.x < 90 ? 26 : 0) - torch.intensity) * Math.min(1, dt * 6);

    const nt = closing ? (skin ? 0.45 : 0.35) : calling ? 1 : ue * 0.85;
    night += (nt - night) * Math.min(1, dt * 4);
    if (closing || calling || reduced) night = nt;
    if (flat && Math.abs(night - dimmed) > 0.004) { dimmed = night; dimmer.style.opacity = (night * 0.705).toFixed(3); }
    const bu = back.material.uniforms;
    bu.uNight.value = night;
    bu.uX.value = 0.62 + pointer.sx * 0.16;
    if (skin) {
      const far = closing ? 0 : Math.min(1, window.scrollY / vh);
      bu.uShift.value.set(-pointer.sx * 0.034, reduced ? 0 : pointer.sy * 0.012 - far * 0.03);
    }
    bu.uWarm.value = closing ? 0.5 : calling ? 0 : theirs * ue * 0.5;
    scene.environmentRotation.set(pointer.sy * 0.25, pointer.sx * 0.5 + Math.sin(time * 0.12) * 0.25, 0);

    renderer.render(scene, camera);
  }

  // ── loop ────────────────────────────────────────────────────────────────
  let sum = 0, seen = 0, low = 0, settled = false, compiled = false, key0 = "", shown = false;
  function loop() {
    const now = performance.now();
    const dtRaw = last ? (now - last) / 1000 : 0.016;
    last = now;
    const dt = Math.min(dtRaw, 0.1);

    if (!compiled) return;
    // nothing to draw while a solid section covers the stage
    const y0 = window.scrollY;
    if (sec.solid.some((b) => b.y <= y0 && b.y + b.h >= y0 + window.innerHeight)) return;

    if (reduced) {
      const k = `${window.scrollY}|${bus.dirty}|${JSON.stringify(bus.hours)}`;
      if (k === key0) return;
      key0 = k;
    } else {
      time += dt;
      if (shown && !settled && dtRaw < 0.25 && ++seen > 20) sum += dtRaw;
      if (seen >= 65) {
        const avg = sum / (seen - 20), to = step;
        if (low) { if (avg > low * 1.1) step = STEPS.length - 1; settled = true; }
        else if (avg > 0.0195) {
          if (STEPS[step + 1] < STEPS[step]) step++;
          // stuck at 30 even at the lightest: probably a phone's battery saver, not the drawing. Try sharp again, once
          else if (step && avg > 0.03 && avg < 0.036) { low = avg; step = 0; }
          else settled = true;
        }
        if (step !== to) resize();
        seen = sum = 0;
      }
    }
    frame(now, dt);
    if (!shown && cityOn) { shown = true; born = performance.now(); onReady?.(); } // now it can take over from the plain picture
  }

  const onMove = (ev) => {
    if (ev.pointerType === "touch") return;
    pointer.nx = (ev.clientX / window.innerWidth) * 2 - 1;
    pointer.ny = -((ev.clientY / window.innerHeight) * 2 - 1);
    pointer.x = (ev.clientX - W / 2) / UNIT;
    pointer.y = (H / 2 - ev.clientY) / UNIT;
  };
  const onLeave = () => { pointer.x = pointer.y = 99; pointer.nx = pointer.ny = 0; };
  const mq = window.matchMedia("(max-width: 760px) and (orientation: portrait)");
  const onMq = () => { portrait = mq.matches; bus.dirty++; };

  onMq();
  resize();
  measure();
  born = performance.now();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  mq.addEventListener("change", onMq);
  if (!reduced) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
  }
  ScrollTrigger.addEventListener("refresh", measure);
  gsap.ticker.add(loop);
  // prepare the shaders in the background, so the first frames don't stall the page
  renderer.compileAsync(scene, camera).catch(() => {}).finally(() => { compiled = true; });

  return () => {
    gsap.ticker.remove(loop);
    ScrollTrigger.removeEventListener("refresh", measure);
    ro.disconnect();
    mq.removeEventListener("change", onMq);
    window.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    bladeGeo.dispose(); haloGeo.dispose(); steel.dispose(); halos.material.dispose(); back.material.dispose();
    scene.environment?.dispose();
    renderer.dispose();
  };
}
