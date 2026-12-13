import { gameConfig } from '../../config/gameConfig'

interface BoostBarProps {
  remainingMs: number
}

export function BoostBar({ remainingMs }: BoostBarProps) {
  if (remainingMs <= 0) return null

  const duration = gameConfig.boost.durationMs
  const ratio = Math.min(1, Math.max(0, remainingMs / duration))
  const seconds = Math.ceil(remainingMs / 1000)

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden rounded-b-3xl"
      aria-hidden={false}
    >
      <div className="flex items-center justify-between px-3 pb-1 pt-0.5 text-xs font-bold text-arcade-yellow">
        <span>2x</span>
        <span className="tabular-nums">{seconds}s</span>
      </div>
      <div
        role="progressbar"
        aria-label="Zlatý boost"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        className="h-2 w-full bg-black/30"
      >
        <div
          className="h-full rounded-tr-full bg-gradient-to-r from-arcade-orange via-arcade-yellow to-arcade-yellow shadow-[0_0_12px_rgba(255,209,102,0.7)] transition-[width] ease-linear"
          style={{
            width: `${ratio * 100}%`,
            transitionDuration: `${gameConfig.boost.tickMs}ms`,
          }}
        />
      </div>
    </div>
  )
}
