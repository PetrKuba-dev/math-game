import { beforeEach, describe, expect, it, vi } from 'vitest'
import { gameConfig } from '../config/gameConfig'
import {
  loadBestLevel,
  loadSoundEnabled,
  saveBestLevel,
  saveSoundEnabled,
} from './storage'

describe('storage', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => store.clear(),
    })
  })

  it('stores and loads best level', () => {
    expect(loadBestLevel()).toBe(0)
    saveBestLevel(12)
    expect(loadBestLevel()).toBe(12)
    saveBestLevel(8)
    expect(loadBestLevel()).toBe(12)
    saveBestLevel(20)
    expect(loadBestLevel()).toBe(20)
  })

  it('ignores invalid best level values', () => {
    localStorage.setItem(gameConfig.storageKeys.bestLevel, 'nope')
    expect(loadBestLevel()).toBe(0)
    localStorage.setItem(gameConfig.storageKeys.bestLevel, '-3')
    expect(loadBestLevel()).toBe(0)
    localStorage.setItem(gameConfig.storageKeys.bestLevel, '4.5')
    expect(loadBestLevel()).toBe(0)
  })

  it('handles localStorage exceptions', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('denied')
      },
    })
    expect(loadBestLevel()).toBe(0)
    expect(() => saveBestLevel(5)).not.toThrow()
    expect(loadSoundEnabled()).toBe(true)
    expect(() => saveSoundEnabled(false)).not.toThrow()
  })

  it('persists sound preference', () => {
    expect(loadSoundEnabled()).toBe(true)
    saveSoundEnabled(false)
    expect(loadSoundEnabled()).toBe(false)
  })
})
