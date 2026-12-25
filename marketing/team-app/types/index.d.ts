export type View = { job: string; step: number; person: string }

declare module 'claude-code' {
  interface PluginState {
    'marketing-team': { view: Shaped<View> }
  }
}
