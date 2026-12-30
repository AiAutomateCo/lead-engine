export type View = { job: string; step: number; person: string }
export type Os = { tab: string }

declare module 'claude-code' {
  interface PluginState {
    'marketing-team': { view: Shaped<View>; os: Shaped<Os> }
  }
}
