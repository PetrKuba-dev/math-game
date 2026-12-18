// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { gameConfig } from '../../config/gameConfig'
import { createEmptyCollection } from '../../game/stickers/collection'
import {
  EDITIONS,
  getStickersForEdition,
} from '../../game/stickers/stickerCatalog'
import { preloadImagesWhenIdle } from '../../services/imagePreload'
import { AlbumOverlay } from './AlbumOverlay'

vi.mock('../../services/imagePreload', () => ({
  preloadImage: vi.fn(),
  preloadImagesWhenIdle: vi.fn(() => () => {}),
}))

function stubMatchMedia(wide: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    // Reduced motion makes page flips instant, so assertions do not wait for animations.
    matches: query.includes('reduced-motion') ? true : wide,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  }))
}

function renderAlbum(
  overrides: Partial<Parameters<typeof AlbumOverlay>[0]> = {},
) {
  const props = {
    open: true,
    initialEditionId: null,
    collection: createEmptyCollection(),
    onClose: vi.fn(),
    onSetPreferred: vi.fn(),
    onPin: vi.fn(),
    ...overrides,
  }
  render(<AlbumOverlay {...props} />)
  return props
}

function visibleEditions(): string[] {
  return screen
    .getAllByRole('region')
    .map((el) => el.getAttribute('aria-label') ?? '')
}

describe('AlbumOverlay', () => {
  beforeEach(() => {
    stubMatchMedia(true)
    localStorage.clear()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('opens on the first spread by default', () => {
    renderAlbum()
    expect(visibleEditions()).toEqual([
      'Edice Dračí říše',
      'Edice Kouzelný les',
    ])
    expect(screen.getByLabelText('Předchozí stránka')).toBeDisabled()
  })

  it('reopens the last viewed spread', () => {
    localStorage.setItem(gameConfig.storageKeys.albumPage, '5')
    renderAlbum()
    expect(visibleEditions()).toEqual([
      'Edice Zvířecí kamarádi',
      'Edice Pohádkové bytosti',
    ])
  })

  it('jumps to an edition via its tab and remembers it', () => {
    renderAlbum()
    fireEvent.click(screen.getByRole('button', { name: /^Podmořský svět,/ }))
    expect(visibleEditions()).toEqual([
      'Edice Podmořský svět',
      'Edice Vesmírní dobrodruzi',
    ])
    expect(localStorage.getItem(gameConfig.storageKeys.albumPage)).toBe('2')
  })

  it('pages with arrows and arrow keys', () => {
    renderAlbum()
    fireEvent.click(screen.getByLabelText('Další stránka'))
    expect(visibleEditions()[0]).toBe('Edice Podmořský svět')
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(visibleEditions()[0]).toBe('Edice Zvířecí kamarádi')
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(visibleEditions()[0]).toBe('Edice Podmořský svět')
  })

  it('opens the spread of the requested edition', () => {
    renderAlbum({ initialEditionId: 'robot-planet' })
    expect(visibleEditions()).toEqual([
      'Edice Dinosauří svět',
      'Edice Robotí planeta',
    ])
  })

  it('shows one page at a time on narrow screens', () => {
    stubMatchMedia(false)
    renderAlbum({ initialEditionId: 'magic-forest' })
    expect(visibleEditions()).toEqual(['Edice Kouzelný les'])
    fireEvent.click(screen.getByLabelText('Předchozí stránka'))
    expect(visibleEditions()).toEqual(['Edice Dračí říše'])
  })

  it('pins an owned sticker and toggles the searched edition', () => {
    const sticker = getStickersForEdition('dragon-realm')[0]!
    const props = renderAlbum({
      collection: {
        ...createEmptyCollection(),
        ownedStickerIds: [sticker.id],
      },
    })
    fireEvent.click(screen.getByRole('button', { name: sticker.name }))
    fireEvent.click(screen.getByRole('button', { name: '📌 Připnout' }))
    expect(props.onPin).toHaveBeenCalledWith(sticker.id)

    fireEvent.click(screen.getAllByRole('button', { name: '🔍 Hledat' })[0]!)
    expect(props.onSetPreferred).toHaveBeenCalledWith('dragon-realm')
  })

  it('preloads thumbnails of the neighbouring spreads only', () => {
    renderAlbum({ initialEditionId: 'magic-forest' })
    expect(preloadImagesWhenIdle).toHaveBeenCalled()
    const srcs = vi.mocked(preloadImagesWhenIdle).mock.calls.at(-1)![0]
    const nextSpread = getStickersForEdition(EDITIONS[2]!.id).map(
      (s) => s.thumbnail,
    )
    const currentSpread = getStickersForEdition(EDITIONS[0]!.id).map(
      (s) => s.thumbnail,
    )
    expect(srcs).toEqual(expect.arrayContaining(nextSpread))
    expect(srcs).not.toEqual(expect.arrayContaining(currentSpread))
  })

  it('closes on Escape', () => {
    const props = renderAlbum()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(props.onClose).toHaveBeenCalled()
  })
})
