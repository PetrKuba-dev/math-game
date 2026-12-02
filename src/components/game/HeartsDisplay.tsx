import { motion } from 'framer-motion'
import { gameConfig } from '../../config/gameConfig'

interface HeartsDisplayProps {
  hearts: number
  className?: string
}

export function HeartsDisplay({ hearts, className }: HeartsDisplayProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-label={`Životy: ${hearts}`}>
      {Array.from({ length: gameConfig.hearts.max }, (_, index) => {
        const filled = index < hearts
        return (
          <motion.span
            key={index}
            animate={
              filled
                ? { scale: 1, opacity: 1 }
                : { scale: 0.85, opacity: 0.35 }
            }
            transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            className="text-2xl sm:text-3xl"
          >
            {filled ? '❤️' : '🖤'}
          </motion.span>
        )
      })}
    </div>
  )
}
