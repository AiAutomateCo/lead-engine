// A furnace burner seen from the side, with a row of gas flames, drawn by one small WebGL shader (no library).
// Everything is measured in canvas heights, so the same burner works on a phone, a computer and as a still picture.
// createBurner(canvas) returns { light(), lit(), resize(), draw(t), start(), stop(), end() }, or null when there's no WebGL.
const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }";

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uT; uniform float uSince; uniform float uWrap;
const float GAP = .150;                                    // from one flame to the next
const float TOP = .335, LOW = .105;                        // the steel bar
float h1(float n){ return fract(sin(n*127.1 + 3.7)*43758.5453); }
float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(h1(i), h1(i+1.), f); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); float n = i.x + i.y*57.;
  return mix(mix(h1(n), h1(n+1.), f.x), mix(h1(n+57.), h1(n+58.), f.x), f.y); }
float lap(float i){ return uWrap > 0. ? mod(i, uWrap) : i; }   // uWrap flames, then it repeats: for the still picture
float grain(float x, float row){ float i = floor(x), f = fract(x), n = uWrap*GAP*15.; f = f*f*(3.-2.*f);
  return uWrap > 0. ? mix(h1(mod(i, n) + row), h1(mod(i + 1., n) + row), f) : mix(h1(i + row), h1(i + 1. + row), f); }

float there(float i){ return uWrap > 0. ? 1. : step(0., i); }

// how far flame i is lit: catches from left to right, jumps up, then settles
vec2 burn(float i){
  float at = uSince - max(i, 0.)*GAP*uRes.y/uRes.x*1.35 - h1(i*3.1)*.07;
  if (at <= 0.) return vec2(0.);
  float on = 1. - exp(-at*9.);
  return vec2(on, 1. + .55*exp(-at*4.2)*sin(min(at*7., 3.1416)));
}

// one flame, with its foot at 0,0: x = the pale cone, y = the blue around it. soft blurs the ones behind
vec2 flame(vec2 q, float i, float size, float soft){
  float s = lap(i)*13.7 + soft*41.;
  float breathe = (n1(uT*2.1 + s) - .5)*.16 + (n1(uT*7.3 + s*1.7) - .5)*.08;
  float h = max(.182*size*(1. + (h1(s) - .5)*.24 + breathe), .001);
  float y = max(q.y, 0.), up = clamp(y/.30, 0., 1.);
  float x = q.x;
  x -= (n1(uT*.9 + s*.31) - .5)*(.022*up + .075*up*up);                 // leans a little
  x += (n2(vec2(q.x*9. + s, q.y*8. - uT*2.6)) - .5)*.060*up;            // and wavers as it climbs
  float v = y/h, vc = min(v, 1.);
  float w = .0265*pow(1. - pow(vc, 1.45), .9)*(.80 + .20*smoothstep(0., .30, v));
  float d = abs(x) - w, thin = .0075 + .010*soft;
  float foot = smoothstep(-.002, .036, q.y);
  float tip = 1. - smoothstep(.80 - .2*soft, 1.16, v);
  float shell = exp(-pow((d + .006)/thin, 2.))*(.42 + .40*vc);
  float fill = smoothstep(.007 + .006*soft, -.016, d)*(.38 + .12*vc);
  float cone = (shell + fill)*foot*tip;
  float hm = h*(2.75 + (n1(uT*3.1 + s*.7) - .5)*.55), vm = min(y/hm, 1.);
  float wm = (.041 + .012*soft)*(1. + .32*sin(min(vm*2.8, 1.5708)))*pow(1. - vm, .72) + .003;
  float m = exp(-1.7*x*x/(wm*wm))*(1. - vm)*(.55 + .45*(1. - vm))*smoothstep(-.004, .06, q.y);
  m *= .72 + .56*n2(vec2(x*24. + s, y*13. - uT*3.4));                   // thin and thick places
  return vec2(cone, m)*step(-.004, q.y);
}

void main(){
  vec2 p = gl_FragCoord.xy/uRes.y; float px = 1./uRes.y;
  float c = p.x/GAP - .5, i0 = floor(c + .5);
  vec3 add = vec3(0.); vec3 col = vec3(0.); float a = 0.;

  float glow = 0., streak = 0.;
  for (int k = -3; k <= 3; k++){
    float i = i0 + float(k), dx = p.x - (i + .5)*GAP; vec2 b = burn(i)*there(i);
    float f = b.x*b.y*(.94 + .12*(n1(uT*5. + lap(i)*9.) - .5));
    glow += f*exp(-dx*dx*18.);
    streak += f*exp(-dx*dx*700.);
  }
  for (int k = -1; k <= 1; k++){
    float i = i0 + float(k), dx = p.x - (i + .5)*GAP; vec2 b = burn(i)*there(i), bb = burn(i + .5)*there(i);
    vec2 fl = flame(vec2(dx, p.y - TOP), i, max(b.y, .01), 0.)*b.x;
    vec2 fb = flame(vec2(dx - GAP*.5, p.y - TOP - .010), i + .5, max(bb.y, .01)*.88, 1.)*bb.x;   // a second row behind
    add += fl.x*vec3(.34, .78, 1.12)*1.12 + fl.y*mix(vec3(.022, .22, 1.12), vec3(.085, .085, .78), smoothstep(.14, .44, p.y - TOP))*1.25;
    add += fb.x*vec3(.08, .30, .95)*.50 + fb.y*vec3(.012, .11, .76)*.55;
  }
  // light in the air around the row
  float over = p.y - TOP;
  add += vec3(.010, .062, .40)*glow*.22*exp(-pow(max(over - .10, 0.)/.19, 2.))*smoothstep(-.03, .02, over)*smoothstep(1., .80, p.y);

  // the bar: a folded steel channel with a slot under every flame
  float body = smoothstep(LOW - px, LOW + px, p.y)*(1. - smoothstep(TOP - px, TOP + px, p.y));
  if (body > 0.) {
    float y = (p.y - LOW)/(TOP - LOW);                                   // 0 bottom, 1 top
    float br = grain(p.x*15., floor(p.y*uRes.y*.5)*17.3)*.5 + n1(floor(p.y*uRes.y*.5)*3.1)*.5;
    float face = mix(.12, .42, smoothstep(.36, .92, y));                  // dim night light from above
    face = mix(face, .045 + .05*smoothstep(0., .30, y), 1. - smoothstep(.325, .345, y)); // the channel folds back under
    face *= .78 + .44*br;
    face += .46*smoothstep(.945, .965, y)*(.7 + .6*br);                   // top lip
    face += .16*exp(-pow((y - .35)/.018, 2.)) + .05*exp(-pow((y - .02)/.03, 2.));
    vec3 steel = vec3(.62, .72, .88)*face*.72;
    float lipless = 1. - smoothstep(.93, .97, y);
    float fall = exp(-(1. - y)*2.6);
    vec3 lit = vec3(.05, .27, 1.)*glow*.20*fall*(.65 + .7*br);            // blue light washing down the face
    lit += vec3(.16, .50, 1.)*streak*.62*exp(-(1. - y)*4.2)*(.55 + .9*br)*lipless; // each flame's smear in the brushed steel
    lit += vec3(.30, .66, 1.)*(streak*.62 + glow*.10)*smoothstep(.94, .97, y);
    lit *= mix(.40, 1., smoothstep(.30, .36, y));
    vec3 m = steel + lit;
    float gx = abs(p.x - (i0 + .5)*GAP);                                  // the slot
    float slot = (1. - smoothstep(.0065 - px, .0065 + px, gx))*smoothstep(.66 - px*4., .66 + px*4., y);
    float edge = (1. - smoothstep(.0065 + px*.5, .0065 + px*2., gx))*smoothstep(.645, .66, y) - slot;
    vec2 b0 = burn(i0);
    m = mix(m, vec3(.004, .006, .010) + vec3(.03, .16, .62)*b0.x*smoothstep(.66, 1., y)*.9, slot);
    m += max(edge, 0.)*(vec3(.06, .07, .09) + vec3(.03, .13, .38)*b0.x);
    col = m*body; a = body;
    add *= 1. - body*.85;
  }
  col += 1. - exp(-add*1.25);
  gl_FragColor = vec4(col, max(a, max(col.r, max(col.g, col.b))));
}`;

export function createBurner(canvas, { wrap = 0 } = {}) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn("Burner unavailable, using the still picture."); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, "a");
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const uRes = u("uRes"), uT = u("uT"), uSince = u("uSince"), uWrap = u("uWrap");
  let litAt = Infinity, raf = 0, last = 0;

  const self = {
    light() { litAt = performance.now() / 1000; }, // catches from left to right
    lit() { litAt = -100; }, // already burning
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    },
    draw(t = performance.now() / 1000) {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uT, t % 600);
      gl.uniform1f(uSince, litAt === Infinity ? 0 : Math.min(t - litAt, 60));
      gl.uniform1f(uWrap, wrap);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    start() {
      if (raf) return;
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        if (now - last < 30) return; // about 30 frames a second is plenty for a flame
        last = now;
        self.draw(now / 1000);
      };
      raf = requestAnimationFrame(loop);
    },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    end() { self.stop(); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
  return self;
}
