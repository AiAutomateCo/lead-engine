import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { View } from '../types'
import { drawMap, ends, links, steps } from './map'
import { JOBS, WHO } from './team'

const PANE = 'marketing-team'
const TITLE = 'Marketing team'
const FULL_PAGE = 'https://claude.ai/artifact/G1Y9jUTVTJcN3UN77RM9jx'
const view = atom({ plugin: 'marketing-team', key: 'view' } as const, { job: 'campaign', step: 0, person: '' } as View, { shape: 'view-1' })

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'team', description: 'Show the marketing team map' })
    // Only in the marketing project, whatever its folder is called.
    const isHere = await $.fs.exists(`${e.cwd}/marketing/board.md`).catch(() => false)
    if (isHere) void $.ui.open({ id: PANE, title: TITLE, columns: 64 })

    return next(e)
  })

  on('command.run', { command: 'team' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE, columns: 64, placement: 'full', closeOnEscape: true })

    return { text: 'Marketing team map opened.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const v = await read($, view)
    const all = steps(v.job), step = all[v.step] ?? all[0]!
    const go = (to: Partial<View>) => update($, view, old => ({ ...old, ...to }))
    const move = (by: number) => update($, view, old => ({ ...old, person: '', step: Math.max(0, Math.min(steps(old.job).length - 1, old.step + by)) }))
    const who = v.person ? WHO[v.person] : undefined, l = v.person ? links(v.person) : undefined
    const isWide = e.props.bodyColumns >= 110
    const { Box, Text, Button, Select, Link } = $.ui.resolve(e)

    if (e.props.placement === 'widget') return <Text>{who ? who.n : `${JOBS[v.job]?.[0]}: ${ends(step[0])}`}</Text>

    let picture = null
    if (e.surface !== 'terminal') {
      const { Svg } = $.ui.resolve(e)
      picture = <Svg source={drawMap(v, !isWide)} alt={who ? `${who.n} and who they work with` : `${JOBS[v.job]?.[0]}, step ${v.step + 1}: ${ends(step[0])}`} isInteractive />
    }

    const words = who && l ? (
      <Box flexDirection="column" gap={1}>
        <Text bold>{who.n}</Text>
        <Text>{who.d}</Text>
        {l.from.length > 0 && <Box flexDirection="column"><Text bold>Gets from</Text>{l.from.map(x => <Text>{WHO[x.who]?.n}: {x.what}</Text>)}</Box>}
        {l.to.length > 0 && <Box flexDirection="column"><Text bold>Hands to</Text>{l.to.map(x => <Text>{WHO[x.who]?.n}: {x.what}</Text>)}</Box>}
      </Box>
    ) : (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" justifyContent="space-between" alignItems="center" gap={1}>
          <Text dimColor>Step {v.step + 1} of {all.length}</Text>
          <Box flexDirection="row" gap={1}>
            <Button key="back" label="Back" hotkey="b" onPress={() => move(-1)} />
            <Button key="next" label="Next" hotkey="n" variant="primary" onPress={() => (v.step >= all.length - 1 ? go({ step: 0 }) : move(1))} />
          </Box>
        </Box>
        <Text bold>{ends(step[0])}</Text>
        <Text>{step[2]}</Text>
      </Box>
    )

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {Object.entries(JOBS).map(([k, j]) => (
            <Button key={`job-${k}`} label={j[0]} variant={!v.person && k === v.job ? 'primary' : 'secondary'} onPress={() => go({ job: k, step: 0, person: '' })} />
          ))}
        </Box>
        {picture}
        {words}
        <Box flexDirection="row" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={1}>
          <Select key="person" label="See one person" value={v.person || 'none'} options={[{ value: 'none', label: 'Everyone' }, ...Object.entries(WHO).map(([value, w]) => ({ value, label: w.n }))]} onSelect={p => go({ person: p === 'none' ? '' : p })} />
          <Link href={FULL_PAGE} label="Open the full page" />
        </Box>
      </Box>
    )
  })
}
