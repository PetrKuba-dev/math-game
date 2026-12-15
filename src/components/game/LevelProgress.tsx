import { AnimatePresence, motion } from 'framer-motion'
import { isBossLevel } from '../../game/boss/bossConfig'
import { getLevelWindow, isCommercialLevel } from '../../game/engine/selectors'

interface LevelProgressProps {
  level: number
}

function bubbleTone(level: number, current: number): string {
  if (isBossLevel(level)) {
    if (level < current) return 'bg-arcade-red/60 text-white'
    if (level === current) return 'bg-arcade-red text-white glow-current-boss scale-125 z-10 mx-4'
    return 'bg-arcade-red text-white'
  }
  if (level < current) return 'bg-emerald-400/80 text-slate-900'
  if (level === current) return 'bg-arcade-yellow text-slate-900 glow-current scale-125 z-10 mx-4'
  const step = Math.min(4, Math.floor((level - current) / 3))
  const future = [
    'bg-violet-400/70',
    'bg-fuchsia-400/70',
    'bg-orange-400/70',
    'bg-rose-400/70',
    'bg-red-500/70',
  ]
  return `${future[step]} text-white`
}

export function LevelProgress({ level }: LevelProgressProps) {
  const windowLevels = getLevelWindow(level)

  return (
    <div className="flex items-center justify-center gap-1.5 pb-4 sm:gap-3">
      <AnimatePresence initial={false} mode="popLayout">
        {windowLevels.map((value) => {
          const isCurrent = value === level
          const isDone = value < level
          const isShop = isCommercialLevel(value)
          return (
            <motion.div
              key={value}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: isCurrent ? 1.25 : 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className={[
                'relative flex h-9 w-9 items-center justify-center rounded-full text-base font-bold sm:h-12 sm:w-12 sm:text-lg',
                bubbleTone(value, level),
              ].join(' ')}
            >
              <span>{value}</span>
              {isDone && (
                <span className="absolute -right-1 -top-1 text-xs">✓</span>
              )}
              {isShop && (
                <span className="absolute flex items-center justify-center w-8 h-8 bg-arcade-yellow rounded-full ring-2 ring-arcade-purple -top-5 text-sm" aria-hidden>
                  <span className="drop-shadow-[0_0_1px_rgba(0,0,0,1)]">🛒</span>
                </span>
              )}
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
