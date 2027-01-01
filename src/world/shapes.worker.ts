import { shape } from './shapes'

/** Builds shapes away from the page, so that scrolling never waits for one. */
self.onmessage = (e: MessageEvent<{ names: string[]; n: number }>) => {
  for (const name of e.data.names) {
    try {
      const cloud = shape(name, e.data.n)
      self.postMessage({ name, cloud })
    } catch { /* The page builds this one itself */ }
  }
}
