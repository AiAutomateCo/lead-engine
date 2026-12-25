import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'marketing-team', component: 'Pane', requestId: 'marketing-team',
  props: { title: 'Marketing team', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

for (const [has, opens] of [[true, 1], [false, 0]] as const)
  test(`${has ? 'opens by itself in the marketing project' : 'stays closed in other projects'}`, async ($, on) => {
    let opened = 0
    on('command.register', () => ({ value: { command: 'team' } }))
    on('fs.exists', () => ({ value: has }))
    on('ui.open', () => { opened++; return { value: { isPlaced: true } } })
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    await $.session.start({ cwd: '/work/lead-engine', surface: 'desktop', isInteractive: true })
    expect(opened).toBe(opens)
  })

test('picks a job, steps through it, and shows one person, on every surface', async ($, on) => {
  on('fs.read', () => { throw new Error('no such file') })
  for (const surface of ['desktop', 'mobile', 'vscode', 'terminal'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    await ui.press({ key: 'job-reel' })
    expect((await ui.find({ type: 'Text', text: /^Step/ }))?.text).toBe('Step 1 of 8')
    await ui.press({ key: 'next' })
    await ui.press({ key: 'next' })
    expect((await ui.find({ type: 'Text', text: /→/ }))?.text).toBe('Trend scout → Copywriter')
    if (surface !== 'terminal') expect((await ui.find({ type: 'Svg' })) !== undefined).toBe(true)
    await ui.select({ key: 'person', value: 'analyst' })
    expect((await ui.find({ type: 'Text', text: /^Ads manager:/ }))?.text).toBe('Ads manager: results')
    await ui.select({ key: 'person', value: 'none' })
    await ui.unmount()
  }
})

test('uses the team in the project when there is one, and ignores a broken one', async ($, on) => {
  const person = (n: string) => ({ n, i: '', d: n })
  const team = { left: ['cook'], right: ['#Kitchen', 'baker'], who: { you: person('You'), dir: person('Director'), out: person('Customers'), cook: person('Cook'), baker: person('Baker') }, jobs: { lunch: ['Lunch', [[[['cook', 'baker']], 'soup', 'Soup first.']]] } }
  let file = ''
  on('fs.read', () => ({ value: file }))
  for (const [text, words] of [[JSON.stringify(team), 'Cook → Baker'], [JSON.stringify({ ...team, left: ['nobody'] }), 'You → Director'], ['{', 'You → Director']] as const) {
    file = text
    const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
    expect((await ui.find({ type: 'Text', text: /→/ }))?.text).toBe(words)
    await ui.unmount()
  }
})
