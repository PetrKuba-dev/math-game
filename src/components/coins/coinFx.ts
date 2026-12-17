/** Shared hints for coin fly animations across screens. */

let pendingAnchor: DOMRect | null = null
let lastShownCoins: number | null = null
let skipAnimation = false
let flightId = 0

export function nextFlightId(): number {
  flightId += 1
  return flightId
}

export function setCoinAnchor(target: Element | DOMRect | null): void {
  if (!target) {
    pendingAnchor = null
    return
  }
  pendingAnchor =
    target instanceof DOMRect ? target : target.getBoundingClientRect()
}

export function takeCoinAnchor(): DOMRect | null {
  const anchor = pendingAnchor
  pendingAnchor = null
  return anchor
}

export function peekCoinAnchor(): DOMRect | null {
  return pendingAnchor
}

export function getLastShownCoins(): number | null {
  return lastShownCoins
}

export function setLastShownCoins(value: number): void {
  lastShownCoins = Math.max(0, Math.floor(value))
}

/** Call on START / CONTINUE / EXIT so the next wallet mounts without a flight. */
export function resetCoinFx(): void {
  pendingAnchor = null
  lastShownCoins = null
  skipAnimation = true
}

export function consumeSkipAnimation(): boolean {
  if (!skipAnimation) return false
  skipAnimation = false
  return true
}

export function rectCenter(rect: DOMRect): { x: number; y: number } {
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  }
}

export function queryCoinSource(): DOMRect | null {
  const el = document.querySelector('[data-coin-source]')
  return el ? el.getBoundingClientRect() : null
}

export function queryCoinTarget(name = 'boss'): DOMRect | null {
  const el = document.querySelector(`[data-coin-target="${name}"]`)
  return el ? el.getBoundingClientRect() : null
}

export function defaultEarnOrigin(): { x: number; y: number } {
  return {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.28,
  }
}

export function defaultSpendTarget(): { x: number; y: number } {
  return {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.12,
  }
}
