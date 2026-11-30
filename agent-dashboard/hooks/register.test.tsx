import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'agent-dashboard',
  component: 'Pane',
  requestId: 'agent-dashboard',
  props: {
    title: 'Sub-agents',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

const USAGE = {
  startedAt: 0,
  context: { window: 200000 },
  rateLimits: [],
}

test('the pane is empty before any sub-agent spawns, on every surface', async ($, on) => {
  on('session.usage', () => ({ value: USAGE }))
  on('clock.now', () => ({ value: 1_000_000 }))

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    const text = await ui.find({ type: 'Text', text: /No sub-agents yet/ })
    expect(text?.text).toBe('No sub-agents yet.')
    await ui.unmount()
  }
})

test('a spawned sub-agent shows as a running row with its task', async ($, on) => {
  on('session.usage', () => ({ value: USAGE }))
  on('clock.now', () => ({ value: 1_000_000 }))
  on('command.register', () => ({ value: { command: 'subagents' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('agent.spawn', () => ({ model: 'test', agentId: 'agent-1' }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.agent.spawn({
    tool_use_id: 'tool-1',
    prompt: 'Read the README.',
    description: 'Read README',
    subagentType: 'Explore',
    provider: { plugin: 'engine', tier: 'core' },
    parentModel: 'test',
    background: false,
    fork: false,
  })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /Read README/ }))?.text).toBe('Read README')
  expect((await ui.find({ type: 'Text', text: /running/ }))?.text).toContain('running')
  await ui.unmount()
})

// `dashboard` is a name Claude Code reserves, and a refused registration skips the hook that opens the pane.
test('the mod registers /subagents, which opens the pane', async ($, on) => {
  const registered: string[] = []
  const opened: string[] = []
  on('command.register', (_, e) => {
    registered.push(e.name)

    return { value: { command: e.name } }
  })
  on('ui.open', (_, e) => {
    opened.push(e.id)

    return { value: { isPlaced: true } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(registered).toEqual(['subagents'])
  expect(opened).toEqual(['agent-dashboard'])

  const out = await $.command.run({
    command: 'subagents',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(out.text).toBe('Sub-agent dashboard opened.')
  expect(opened).toEqual(['agent-dashboard', 'agent-dashboard'])
})
