/** What the Marketing OS panel shows, read from `marketing/work.json`. */
export type Piece = { id: string; kind: string; name: string; line: string; status: string; secs?: number; use?: string; posts?: string }
export type Work = { pieces: Piece[]; ads: { dates: [string, string][]; ready: [string, string, boolean][] }; waiting: [string, string][] }

export const TABS: Record<string, { label: string; title: string; kinds: string[]; open: string }> = {
  campaign: { label: 'Everything', title: "Everything we've made", kinds: [], open: 'Open Marketing OS' },
  reel: { label: 'Reels', title: 'Your newest reels', kinds: ['reel'], open: 'Watch the reels' },
  ads: { label: 'Paid ads', title: 'Your ads', kinds: [], open: 'See the ads' },
  social: { label: 'Social posts', title: 'Your posts', kinds: ['post'], open: 'See the posts' },
  email: { label: 'Emails', title: 'Your emails', kinds: ['email'], open: 'Read the emails' },
  page: { label: 'Website', title: 'Your website', kinds: ['page'], open: 'See the pages' },
}
export const STATUS: Record<string, string> = { yes: 'Needs your yes', live: 'Live', hold: 'On hold', stuck: "Can't send yet", done: 'Finished', running: 'Running' }

/** Pieces with no headline of their own show their name instead, over what they are. */
const SMALL: Record<string, string | undefined> = { email: 'Email', page: 'Website page', profile: 'Facebook' }

export function parseWork(text: string): Work {
  const w = JSON.parse(text) as Work
  if (!Array.isArray(w.pieces) || !Array.isArray(w.ads?.dates) || !Array.isArray(w.ads?.ready) || !Array.isArray(w.waiting)) throw new Error('work.json is not whole')
  return w
}

export const piecesFor = (w: Work, tab: string) =>
  tab === 'campaign' ? w.pieces : w.pieces.filter(p => (tab === 'social' ? p.kind === 'post' || !!p.posts || p.kind === 'profile' : TABS[tab]?.kinds.includes(p.kind)))

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const FONT = 'font-family="system-ui,-apple-system,Segoe UI,sans-serif"'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const day = (d: string) => `${MONTHS[Number(d.slice(5, 7)) - 1]} ${Number(d.slice(8, 10))}`

function wrap(text: string, max: number, lines: number): string[] {
  const out: string[] = []
  for (const word of text.split(' ')) {
    const last = out[out.length - 1]
    if (last !== undefined && `${last} ${word}`.length <= max) out[out.length - 1] = `${last} ${word}`
    else out.push(word)
  }
  if (out.length > lines) return [...out.slice(0, lines - 1), `${out[lines - 1]!.replace(/[,:.]$/, '')}…`]
  return out
}

/** The pieces as a wall of cards. A panel can't hold photos, so each card carries the piece's own headline. */
export function drawWall(pieces: Piece[]): string {
  const W = 480, gap = 12, cols = 3, w = (W - gap * (cols - 1)) / cols, h = 196, rows = Math.ceil(pieces.length / cols), H = rows * (h + gap) - gap
  const cards = pieces.map((p, i) => {
    const x = (i % cols) * (w + gap), y = Math.floor(i / cols) * (h + gap), asks = p.status === 'yes', isLive = p.status === 'live' || p.status === 'running'
    const chip = STATUS[p.status] ?? p.status, chipW = chip.length * 6.1 + 18
    const byName = SMALL[p.kind] !== undefined
    const head = wrap(byName ? p.name : p.line, 15, 5).map((l, n) => `<tspan x="12" y="${58 + n * 18}">${esc(l)}</tspan>`).join('')
    const play = p.kind === 'reel' ? `<circle cx="${w - 24}" cy="24" r="12" fill="#fff"/><path d="M${w - 28} 18l10 6-10 6z" fill="#1546c4"/><text x="12" y="28" font-size="11" fill="#c9d6f5">${p.secs ?? ''}s</text>` : ''
    return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="14" fill="url(#${p.kind === 'reel' ? 'a' : 'b'})" stroke="#2c3d6b"/>${play}<text font-size="14.5" font-weight="700" fill="#fff">${head}</text>` +
      `<text x="12" y="${h - 42}" font-size="11.5" fill="#c9d6f5">${esc(SMALL[p.kind] ?? wrap(p.name, 21, 1)[0]!)}</text>` +
      `<rect x="10" y="${h - 32}" width="${chipW}" height="21" rx="10.5" fill="${asks ? '#fff' : isLive ? '#2f6bff' : '#232c40'}"/><text x="19" y="${h - 17.5}" font-size="11" font-weight="600" fill="${asks ? '#1546c4' : '#fff'}">${esc(chip)}</text></g>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${FONT}><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#2459e6"/><stop offset="1" stop-color="#08123a"/></linearGradient><linearGradient id="b" x2="1" y2="1"><stop stop-color="#14224d"/><stop offset="1" stop-color="#05070f"/></linearGradient></defs>${cards}</svg>`
}

/** The ad dates on one line, evenly spaced so the words never collide. */
export function drawDates(dates: [string, string][]): string {
  const W = 480, step = W / dates.length
  const dots = dates.map(([d, what], i) => {
    const x = step * (i + 0.5)
    const words = wrap(what, 14, 2).map((l, n) => `<tspan x="${x}" y="${82 + n * 16}">${esc(l)}</tspan>`).join('')
    return `<text x="${x}" y="28" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">${esc(day(d))}</text><circle cx="${x}" cy="50" r="7" fill="#0a1230" stroke="#7fa4ff" stroke-width="3"/><text font-size="12.5" fill="#c9d6f5" text-anchor="middle">${words}</text>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 116" ${FONT}><rect width="${W}" height="116" rx="14" fill="#0a1230"/><path d="M${step / 2} 50H${W - step / 2}" stroke="#2f6bff" stroke-width="4"/>${dots}</svg>`
}
