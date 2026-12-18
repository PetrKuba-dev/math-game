const MAX_RETAINED = 64
// Keeping the elements referenced keeps their decoded bitmaps eligible to stay cached.
const retained = new Map<string, HTMLImageElement>()

/** Fetches and decodes an image ahead of time. Safe to call repeatedly. */
export function preloadImage(src: string): void {
  if (typeof Image === 'undefined') return
  const existing = retained.get(src)
  if (existing) {
    // Refresh recency.
    retained.delete(src)
    retained.set(src, existing)
    return
  }
  const img = new Image()
  img.decoding = 'async'
  img.src = src
  if (typeof img.decode === 'function') img.decode().catch(() => {})
  retained.set(src, img)
  if (retained.size > MAX_RETAINED) {
    const oldest = retained.keys().next().value
    if (oldest !== undefined) retained.delete(oldest)
  }
}

/** Preloads images when the browser is idle, so it does not compete with animations. */
export function preloadImagesWhenIdle(srcs: readonly string[]): () => void {
  if (srcs.length === 0) return () => {}
  const run = () => srcs.forEach(preloadImage)
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(run, { timeout: 1000 })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(run, 300)
  return () => window.clearTimeout(id)
}
