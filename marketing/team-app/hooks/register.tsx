import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Os, View } from '../types'
import { drawMap, ends, links, steps } from './map'
import { day, drawDates, drawWall, parseWork, piecesFor, STATUS, TABS } from './os'
import { TEAM } from './team'
import type { Team } from './team'

const PANE = 'marketing-team'
const TITLE = 'Marketing team'
const OS_PANE = 'marketing-os'
const OS_TITLE = 'Marketing OS'
const FULL_PAGE = 'https://claude.ai/artifact/G1Y9jUTVTJcN3UN77RM9jx'
const view = atom({ plugin: 'marketing-team', key: 'view' } as const, { job: 'campaign', step: 0, person: '' } as View, { shape: 'view-1' })

const os = atom({ plugin: 'marketing-team', key: 'os' } as const, { tab: 'campaign' } as Os, { shape: 'os-1' })

/** The team as the project has it now, or the copy that came with the panel. */
function parse(text: string): Team {
  const t = JSON.parse(text) as Team
  const known = (k: string) => k.startsWith('#') || !!t.who[k]
  const isWhole = ['you', 'dir', 'out', ...t.left, ...t.right].every(known) && Object.values(t.jobs).every(j => j[1].length > 0 && j[1].every(s => s[0].flat().every(k => !!t.who[k])))
  return isWhole ? t : TEAM
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'os', description: 'Show Marketing OS: the real work' })
    await $.command.register({ name: 'team', description: 'Show the marketing team map' })
    // Only in the marketing project, whatever its folder is called.
    const isHere = await $.fs.exists(`${e.cwd}/marketing/board.md`).catch(() => false)
    if (isHere) void $.ui.open({ id: OS_PANE, title: OS_TITLE, columns: 64 })

    return next(e)
  })

  on('command.run', { command: 'os' }, async $ => {
    await $.ui.open({ id: OS_PANE, title: OS_TITLE, columns: 64 })

    return { text: 'Marketing OS opened.' }
  })

  on('ui.render', { component: 'Pane', requestId: OS_PANE }, async ($, e) => {
    const w = await $.fs.read('marketing/work.json').then(parseWork).catch(() => undefined)
    const saved = await read($, os), tab = TABS[saved.tab] ? saved.tab : 'campaign', t = TABS[tab]!
    const { Box, Text, Button, Link } = $.ui.resolve(e)
    const full = <Link href={`${FULL_PAGE}#${tab}`} label={t.open} />
    if (e.props.placement === 'widget') return full

    const pieces = w ? piecesFor(w, tab) : []
    let wall = null, dates = null
    if (w && e.surface !== 'terminal') {
      const { Svg } = $.ui.resolve(e)
      if (pieces.length) wall = <Svg source={drawWall(pieces)} alt={pieces.map(p => `${p.name}: ${STATUS[p.status] ?? p.status}`).join('. ')} />
      if (tab === 'ads' && w.ads.dates.length) dates = <Svg source={drawDates(w.ads.dates)} alt={w.ads.dates.map(([d, what]) => `${day(d)}: ${what}`).join('. ')} />
    } else if (w) {
      wall = <Box flexDirection="column">{pieces.map(p => <Text>{p.name}: {STATUS[p.status] ?? p.status}</Text>)}</Box>
      if (tab === 'ads') dates = <Box flexDirection="column">{w.ads.dates.map(([d, what]) => <Text>{day(d)}: {what}</Text>)}</Box>
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {Object.entries(TABS).map(([k, x]) => <Button key={`tab-${k}`} label={x.label} variant={k === tab ? 'primary' : 'secondary'} onPress={() => update($, os, () => ({ tab: k }))} />)}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={1}>
          <Text bold>{t.title}</Text>
          {full}
        </Box>
        {!w && <Text>The list of work can't be read here. Your page still has it all.</Text>}
        {w && tab === 'campaign' && w.waiting.length > 0 && (
          <Box flexDirection="column">
            <Text bold>Waiting on you</Text>
            {w.waiting.map(([what]) => <Text>○ {what}</Text>)}
          </Box>
        )}
        {dates}
        {w && tab === 'ads' && (
          <Box flexDirection="column">
            <Text bold>Before they can start</Text>
            {w.ads.ready.map(([what, who, isDone]) => <Text dimColor={isDone}>{isDone ? '✓' : '○'} {what}{!isDone && who ? ` (${who})` : ''}</Text>)}
          </Box>
        )}
        {wall}
        <Button key="team" label="See the team" onPress={async () => { await $.ui.open({ id: PANE, title: TITLE, columns: 64 }) }} />
      </Box>
    )
  })

  on('command.run', { command: 'team' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE, columns: 64, placement: 'full', closeOnEscape: true })

    return { text: 'Marketing team map opened.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const t = await $.fs.read('marketing/team.json').then(parse).catch(() => TEAM)
    const saved = await read($, view)
    // What was picked earlier may have left the team since.
    const v: View = { job: t.jobs[saved.job] ? saved.job : Object.keys(t.jobs)[0]!, step: saved.step, person: t.who[saved.person] ? saved.person : '' }
    const all = steps(t, v.job), at = Math.min(v.step, all.length - 1), step = all[at]!
    const go = (to: Partial<View>) => update($, view, old => ({ ...old, ...to }))
    const move = (by: number) => update($, view, old => ({ ...old, person: '', step: Math.max(0, Math.min(steps(t, old.job).length - 1, old.step + by)) }))
    const who = v.person ? t.who[v.person] : undefined, l = v.person ? links(t, v.person) : undefined
    const isWide = e.props.bodyColumns >= 110
    const { Box, Text, Button, Select, Link } = $.ui.resolve(e)

    if (e.props.placement === 'widget') return <Text>{who ? who.n : `${t.jobs[v.job]?.[0]}: ${ends(t, step[0])}`}</Text>

    let picture = null
    if (e.surface !== 'terminal') {
      const { Svg } = $.ui.resolve(e)
      picture = <Svg source={drawMap(t, { ...v, step: at }, !isWide)} alt={who ? `${who.n} and who they work with` : `${t.jobs[v.job]?.[0]}, step ${at + 1}: ${ends(t, step[0])}`} isInteractive />
    }

    const words = who && l ? (
      <Box flexDirection="column" gap={1}>
        <Text bold>{who.n}</Text>
        <Text>{who.d}</Text>
        {l.from.length > 0 && <Box flexDirection="column"><Text bold>Gets from</Text>{l.from.map(x => <Text>{t.who[x.who]?.n}: {x.what}</Text>)}</Box>}
        {l.to.length > 0 && <Box flexDirection="column"><Text bold>Hands to</Text>{l.to.map(x => <Text>{t.who[x.who]?.n}: {x.what}</Text>)}</Box>}
      </Box>
    ) : (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" justifyContent="space-between" alignItems="center" gap={1}>
          <Text dimColor>Step {at + 1} of {all.length}</Text>
          <Box flexDirection="row" gap={1}>
            <Button key="back" label="Back" hotkey="b" onPress={() => move(-1)} />
            <Button key="next" label="Next" hotkey="n" variant="primary" onPress={() => (at >= all.length - 1 ? go({ step: 0 }) : move(1))} />
          </Box>
        </Box>
        <Text bold>{ends(t, step[0])}</Text>
        <Text>{step[2]}</Text>
      </Box>
    )

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {Object.entries(t.jobs).map(([k, j]) => (
            <Button key={`job-${k}`} label={j[0]} variant={!v.person && k === v.job ? 'primary' : 'secondary'} onPress={() => go({ job: k, step: 0, person: '' })} />
          ))}
        </Box>
        {picture}
        {words}
        <Box flexDirection="row" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={1}>
          <Select key="person" label="See one person" value={v.person || 'none'} options={[{ value: 'none', label: 'Everyone' }, ...Object.entries(t.who).map(([value, w]) => ({ value, label: w.n }))]} onSelect={p => go({ person: p === 'none' ? '' : p })} />
          <Link href={`${FULL_PAGE}#${v.job}`} label="See the real work" />
        </Box>
      </Box>
    )
  })
}
