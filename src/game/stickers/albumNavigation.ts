export type AlbumMode = 'spread' | 'single'

/** Index of the first page shown for `pageIndex` (left page in spread mode). */
export function getSpreadStart(pageIndex: number, mode: AlbumMode): number {
  return mode === 'spread' ? pageIndex - (pageIndex % 2) : pageIndex
}

export function clampPage(pageIndex: number, pageCount: number): number {
  if (pageCount <= 0) return 0
  if (!Number.isInteger(pageIndex)) return 0
  return Math.min(Math.max(pageIndex, 0), pageCount - 1)
}

export function getVisiblePages(
  pageIndex: number,
  mode: AlbumMode,
  pageCount: number,
): number[] {
  const start = getSpreadStart(clampPage(pageIndex, pageCount), mode)
  if (mode === 'single') return [start]
  return start + 1 < pageCount ? [start, start + 1] : [start]
}

function step(mode: AlbumMode): number {
  return mode === 'spread' ? 2 : 1
}

export function getPrevPage(
  pageIndex: number,
  mode: AlbumMode,
): number | null {
  const start = getSpreadStart(pageIndex, mode)
  const prev = start - step(mode)
  return prev >= 0 ? prev : null
}

export function getNextPage(
  pageIndex: number,
  mode: AlbumMode,
  pageCount: number,
): number | null {
  const start = getSpreadStart(pageIndex, mode)
  const next = start + step(mode)
  return next < pageCount ? next : null
}

/** 1 = flip forward, -1 = flip backward, 0 = same view (no flip). */
export function getFlipDirection(
  fromPage: number,
  toPage: number,
  mode: AlbumMode,
): -1 | 0 | 1 {
  const from = getSpreadStart(fromPage, mode)
  const to = getSpreadStart(toPage, mode)
  if (to === from) return 0
  return to > from ? 1 : -1
}
