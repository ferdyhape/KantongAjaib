import { Component, type ErrorInfo, type ReactNode } from 'react'
import ServerErrorPage from './ServerErrorPage'

type State = { failed: boolean }

/** Catches render errors so there is never a blank screen; the reload button is on the 500 page. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    return this.state.failed ? <ServerErrorPage /> : this.props.children
  }
}
