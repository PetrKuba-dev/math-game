// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const created: { src: string; decode: ReturnType<typeof vi.fn> }[] = []

class FakeImage {
  src = ''
  decoding = ''
  decode = vi.fn(() => Promise.resolve())
  constructor() {
    created.push(this)
  }
}

describe('imagePreload', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.useFakeTimers()
    created.length = 0
    vi.stubGlobal('Image', FakeImage)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('creates and decodes an image only once per src', async () => {
    const { preloadImage } = await import('./imagePreload')
    preloadImage('/a.webp')
    preloadImage('/a.webp')
    expect(created).toHaveLength(1)
    expect(created[0]!.src).toBe('/a.webp')
    expect(created[0]!.decode).toHaveBeenCalledTimes(1)
  })

  it('preloads when idle and can be cancelled', async () => {
    const { preloadImagesWhenIdle } = await import('./imagePreload')
    preloadImagesWhenIdle(['/c.webp', '/d.webp'])
    expect(created).toHaveLength(0)
    vi.runAllTimers()
    expect(created.map((i) => i.src)).toEqual(['/c.webp', '/d.webp'])

    const cancel = preloadImagesWhenIdle(['/e.webp'])
    cancel()
    vi.runAllTimers()
    expect(created).toHaveLength(2)
  })
})
