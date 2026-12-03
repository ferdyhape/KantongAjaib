import { Component, type ErrorInfo, type ReactNode } from 'react'
import ServerErrorPage from './ServerErrorPage'

type State = { failed: boolean }

/** Menangkap galat render agar tidak pernah ada layar kosong; tombol muat ulang ada di halaman 500. */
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
