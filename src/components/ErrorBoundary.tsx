import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  title?: string
  body?: string
  reloadLabel?: string
}

type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Pieces Fight crash', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="arena-root flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-xs tracking-[0.28em] text-[var(--ember)] uppercase">
          {this.props.title ?? 'Error'}
        </p>
        <h1 className="font-display text-2xl text-[var(--parchment)]">
          {this.props.body ?? 'Something broke. Reload and try again.'}
        </h1>
        <button
          type="button"
          className="btn-arena btn-arena-primary px-5 py-3 font-display text-sm"
          onClick={() => window.location.reload()}
        >
          {this.props.reloadLabel ?? 'Reload'}
        </button>
      </div>
    )
  }
}
