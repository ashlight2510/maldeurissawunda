import { Component, type ErrorInfo, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Pieces Fight crash', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    const ko = navigator.language.startsWith('ko')
    return (
      <main className="home">
        <h1 className="logo">{ko ? '앗!' : 'Oops!'}</h1>
        <p>{ko ? '화면에 문제가 생겼어요. 두던 판은 저장돼 있습니다.' : 'Something broke. Your game is saved.'}</p>
        <button type="button" className="btn btn--red" onClick={() => location.reload()}>
          {ko ? '다시 열기' : 'Reload'}
        </button>
      </main>
    )
  }
}
