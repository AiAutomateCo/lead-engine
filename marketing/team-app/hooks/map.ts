import type { Step, Team } from './team'

type Pt = { x: number; y: number }
type Seat = Pt & { r: number; s?: number }
type Line = { d: string; at: (u: number) => Pt }

const name = (t: Team, k: string): string => t.who[k]?.n ?? k
const uniq = <T,>(a: T[]): T[] => [...new Set(a)]
const list = (a: string[]): string => (a.length < 2 ? (a[0] ?? '') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`)
const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const steps = (t: Team, job: string): Step[] => t.jobs[job]?.[1] ?? []

/** "Copywriter → Designer and Video producer", as the page words it. */
export function ends(t: Team, pairs: string[][]): string {
  const [p, q] = pairs
  if (pairs.length === 2 && p && q && p[1] === q[0])
    return p[0] === q[1] ? `${name(t, p[0]!)} ⇄ ${name(t, p[1]!)}` : `${name(t, p[0]!)} → ${name(t, p[1]!)} → ${name(t, q[1]!)}`
  return `${list(uniq(pairs.map(e => name(t, e[0]!))))} → ${list(uniq(pairs.map(e => name(t, e[1]!))))}`
}

/** Everyone a person gets work from and hands it to, over every job. */
export function links(t: Team, k: string) {
  const from: Record<string, string[]> = {}, to: Record<string, string[]> = {}, jobs: string[] = []
  for (const j in t.jobs)
    for (const [pairs, label] of steps(t, j))
      for (const [a, b] of pairs) {
        if (a === k) (to[b!] ??= []).push(label)
        if (b === k) (from[a!] ??= []).push(label)
        if (a === k || b === k) jobs.push(j)
      }
  const flat = (o: Record<string, string[]>) => Object.entries(o).map(([who, what]) => ({ who, what: uniq(what).join(', ') }))
  return { from: flat(from), to: flat(to), jobs: uniq(jobs) }
}

type Caption = Pt & { text: string }

function seats(t: Team, W: number, H: number, small: boolean): { P: Record<string, Seat>; captions: Caption[] } {
  const C = { x: W / 2, y: H / 2 }, r = small ? 24 : 30, side = small ? W / 2 - 58 : 262, captions: Caption[] = []
  const P: Record<string, Seat> = {
    dir: { ...C, r: small ? 46 : 60 },
    you: { x: C.x, y: small ? 40 : 48, r: small ? 29 : 36 },
    out: { x: C.x, y: H - (small ? 58 : 64), r: small ? 29 : 36 },
  }
  for (const [row, s] of [[t.right, 1], [t.left, -1]] as const) {
    const size = (k: string) => (k.startsWith('#') ? 0.42 : 1), unit = (H - 16) / row.reduce((n, k) => n + size(k), 0)
    let y = 6
    for (const k of row) {
      const h = size(k) * unit, isCaption = k.startsWith('#'), mid = y + h / 2 - (small && !isCaption ? 9 : 0), v = (mid - C.y) / (H / 2)
      const x = C.x + s * side * (small ? 1 : 0.74 + 0.26 * Math.cos(v * 1.45))
      y += h
      if (isCaption) captions.push({ x, y: mid + 9, text: k.slice(1) })
      else P[k] = { x, y: mid, r, s }
    }
  }
  return { P, captions }
}

const bez = (a: Pt, c: Pt, b: Pt, u: number): Pt => ({
  x: (1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * c.x + u * u * b.x,
  y: (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * c.y + u * u * b.y,
})

function curve(P: Record<string, Seat>, f: string, t: string, small: boolean): Line {
  const F = P[f]!, T = P[t]!, C = P.dir!
  const spot = (p: Seat): Pt => (small && p.s ? { x: p.x - p.s * (p.r + 4), y: p.y } : p)
  const a = spot(F), b = spot(T), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy)
  let c = { x: (a.x + b.x) / 2 - dy * 0.1, y: (a.y + b.y) / 2 + dx * 0.1 }
  if (f !== 'dir' && t !== 'dir') {
    const down = a.y < b.y, pull = F.s !== T.s ? 0 : small ? (down ? 0.42 : 0.6) : (down ? 0.3 : 0.5) * Math.min(1, len / 260)
    c = { x: c.x + (C.x - c.x) * pull, y: c.y }
    for (let n = 0; n < 12; n++) {
      let near = 1e9, at: Pt = C
      for (let u = 0.05; u < 1; u += 0.05) {
        const p = bez(a, c, b, u), d = Math.hypot(p.x - C.x, p.y - C.y)
        if (d < near) { near = d; at = p }
      }
      const gap = C.r + (small ? 16 : 30) - near
      if (gap <= 0) break
      const ux = f === 'you' ? 1 : (at.x - C.x) / (near || 1), uy = f === 'you' ? 0 : (at.y - C.y) / (near || 1)
      c = { x: c.x + ux * (gap * 1.6 + 6), y: c.y + uy * (gap * 1.6 + 6) }
    }
  }
  const cut = (p: Pt, r: number): Pt => { const l = Math.hypot(c.x - p.x, c.y - p.y) || 1; return { x: p.x + ((c.x - p.x) / l) * r, y: p.y + ((c.y - p.y) / l) * r } }
  const A = cut(a, small && F.s ? 0 : F.r + 5), B = cut(b, small && T.s ? 2 : T.r + 5), n = (v: number) => v.toFixed(1)
  return { d: `M${n(A.x)} ${n(A.y)}Q${n(c.x)} ${n(c.y)} ${n(B.x)} ${n(B.y)}`, at: u => bez(A, c, B, u) }
}

/** The map as one SVG: the step's lines lit for a job, or one person's lines. */
export function drawMap(t: Team, v: { job: string; step: number; person: string }, small: boolean): string {
  const W = small ? 420 : 800, H = small ? 700 : 740, { P, captions } = seats(t, W, H, small), all = steps(t, v.job)
  const line = (e: string[]) => curve(P, e[0]!, e[1]!, small), path = (e: string[], c: string) => `<path class="${c}" d="${line(e).d}"/>`
  let lines = '', on: string[] = [], used: string[] = [], tag = ''
  const boxes: { l: number; t: number; r: number; b: number }[] = captions.map(c => ({ l: c.x - 48, r: c.x + 48, t: c.y - 14, b: c.y + 5 })), nodes: string[] = []
  const people = (lit: string[], known: string[]) => {
    for (const k in t.who) {
      const p = P[k]
      if (!p) continue
      const live = lit.includes(k), off = !known.includes(k), under = small || k === 'out', two = !under && name(t, k).length > 11 ? name(t, k).split(' ') : [name(t, k)]
      const x = under ? p.x : p.s === -1 ? p.x - p.r - 10 : p.x + p.r + 10, anchor = under ? 'middle' : p.s === -1 ? 'end' : 'start', w = Math.max(...two.map(w => w.length)) * 7.6
      const rows = two.length === 3 ? [two[0]!, `${two[1]} ${two[2]}`] : two, y = under ? p.y + p.r + 18 : p.y + 5 - (rows.length - 1) * 9
      boxes.push({ l: p.x - p.r, r: p.x + p.r, t: p.y - p.r, b: p.y + p.r })
      if (k !== 'dir') { const l = under ? x - w / 2 : p.s === -1 ? x - w : x; boxes.push({ l, r: l + w, t: y - 14, b: y + 5 + (rows.length - 1) * 18 }) }
      const size = k === 'dir' ? p.r * 0.78 : p.r * 1.06, iy = k === 'dir' ? p.y - p.r * 0.2 : p.y
      const label = k === 'dir' ? `<text x="${p.x}" y="${p.y + p.r * 0.5}" text-anchor="middle" class="d">Director</text>` : rows.map((w, i) => `<text x="${x.toFixed(1)}" y="${(y + i * 18).toFixed(1)}" text-anchor="${anchor}">${esc(w)}</text>`).join('')
      nodes.push(`<g class="${live ? 'on' : off ? 'off' : 'n'}"><title>${esc(`${name(t, k)}: ${t.who[k]!.d}`)}</title>${live ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r + 7}" class="halo"/>` : ''}<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r}" class="disc"/><svg x="${(p.x - size / 2).toFixed(1)}" y="${(iy - size / 2).toFixed(1)}" width="${size}" height="${size}" viewBox="0 0 24 24" class="i">${t.who[k]!.i}</svg>${label}</g>`)
    }
  }
  if (v.person) {
    const l = links(t, v.person), k = v.person
    used = [k, ...l.from.map(e => e.who), ...l.to.map(e => e.who)]; on = [k]
    lines = l.from.map(e => path([e.who, k], 'back') + path([e.who, k], 'dots')).join('') + l.to.map(e => path([k, e.who], 'live') + path([k, e.who], 'dots')).join('')
    people(on, used)
  } else {
    const now = all[v.step] ?? all[0]!, state: Record<string, string> = {}
    used = uniq(all.flatMap(s => s[0].flat()))
    all.forEach((s, i) => s[0].forEach(e => { const id = e.join(); state[id] = state[id] === 'done' || i < v.step ? 'done' : 'rest' }))
    now[0].forEach(e => { delete state[e.join()] })
    lines = Object.entries(state).map(([e, c]) => path(e.split(','), c)).join('') + now[0].map(e => path(e, 'live') + path(e, 'dots')).join('')
    on = now[0].flat(); people(on, used)
    // The label goes on a moving line, where it covers the least of the people and their names.
    const w = now[1].length * 3.9 + 12, h = 13; let best = { cost: 1e9, x: 0, y: 0 }
    for (const l of now[0].map(line)) for (let u = 0.14; u < 0.9; u += 0.04) for (const ox of [0, -0.4, 0.4, -0.8, 0.8]) for (const oy of [0, -14, 14]) {
      const p = l.at(u), x = Math.max(w + 2, Math.min(W - w - 2, p.x + ox * w)), y = p.y + oy; let cost = Math.abs(u - 0.5) * 30 + Math.abs(ox) * 12 + Math.abs(oy) * 0.4
      for (const b of boxes) { const ix = Math.min(x + w + 5, b.r) - Math.max(x - w - 5, b.l), iy = Math.min(y + h + 4, b.b) - Math.max(y - h - 4, b.t); if (ix > 0 && iy > 0) cost += 40 + ix * iy }
      if (cost < best.cost) best = { cost, x, y }
    }
    tag = `<rect x="${(best.x - w).toFixed(1)}" y="${(best.y - h).toFixed(1)}" width="${(w * 2).toFixed(1)}" height="${h * 2}" rx="${h}" fill="#fff"/><text x="${best.x.toFixed(1)}" y="${(best.y + 5).toFixed(1)}" text-anchor="middle" style="fill:#04102e;font-weight:700">${esc(now[1])}</text>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><style>
text{font:600 14px "Hanken Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif;fill:#f3f5f8}.d{font-weight:700}.c{fill:#7eabff}.off text{fill:#8f9aa8}
path{stroke-linecap:round}.rest,.done,.live,.dots,.back{fill:none}.rest{stroke:#a5afbc;stroke-opacity:.17;stroke-width:1.5}.done{stroke:#5b8df0;stroke-opacity:.6;stroke-width:2}.live{stroke:#2f6bf0;stroke-opacity:.8;stroke-width:7}.back{stroke:#7d8898;stroke-opacity:.65;stroke-width:6}
.dots{stroke:#fff;stroke-width:5;stroke-dasharray:.1 21;animation:go .75s linear infinite}@keyframes go{to{stroke-dashoffset:-21.1}}@media(prefers-reduced-motion:reduce){.dots{animation:none}}
.disc{fill:url(#m);stroke:#7d8898;stroke-width:1.5}.on .disc{fill:url(#b);stroke:#a9c7ff}.halo{fill:#2f6bf0;fill-opacity:.3}.i{fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;color:#dfe5ec;overflow:visible}.on .i{color:#fff}.off .disc,.off .i{opacity:.42}
</style><defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#465160"/><stop offset=".55" stop-color="#141a23"/><stop offset="1" stop-color="#232b37"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4c88ff"/><stop offset=".55" stop-color="#1240b4"/><stop offset="1" stop-color="#2a62e6"/></linearGradient><radialGradient id="g" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="#0a2468"/><stop offset=".6" stop-color="#040d26"/><stop offset="1" stop-color="#000"/></radialGradient></defs><rect width="${W}" height="${H}" rx="18" fill="url(#g)"/>${lines}${captions.map(c => `<text x="${c.x.toFixed(1)}" y="${c.y.toFixed(1)}" text-anchor="middle" class="c">${esc(c.text)}</text>`).join('')}${nodes.join('')}${tag}</svg>`
}
