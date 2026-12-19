import { Component, Suspense } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

export class LazyContent extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Could not load Typewell content:', error, info.componentStack)
  }

  render() {
    if (this.state.failed) {
      return (
        <p role="alert">
          This section could not load. Check your connection and{' '}
          <button className="text-button" onClick={() => window.location.reload()}>
            reload Typewell
          </button>
          .
        </p>
      )
    }
    return <Suspense fallback={<p role="status">Loading…</p>}>{this.props.children}</Suspense>
  }
}
