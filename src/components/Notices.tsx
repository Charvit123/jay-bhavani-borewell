import { Component, useEffect, useState, type ReactNode } from 'react'

/** Small notice while the connection is down. */
export function Offline() {
  const [down, setDown] = useState(!navigator.onLine)
  useEffect(() => {
    const read = () => setDown(!navigator.onLine)
    window.addEventListener('online', read)
    window.addEventListener('offline', read)
    return () => { window.removeEventListener('online', read); window.removeEventListener('offline', read) }
  }, [])
  return <div role="status">{down && <p className="offline"><i />You are offline. The page still works, but messages need a connection.</p>}</div>
}

/** Shown if the page itself breaks. */
export class Crash extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    if (!this.state.broken) return this.props.children
    return (
      <main className="crash">
        <svg viewBox="0 0 200 60" aria-hidden="true"><path d="M0 30h70l8-18 12 38 10-28 8 8h92" /></svg>
        <h1>The drill has stopped</h1>
        <p>Something on this page broke. Reloading usually fixes it.</p>
        <button className="plain" onClick={() => window.location.reload()}>Reload the page</button>
      </main>
    )
  }
}
