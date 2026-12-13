import { motion } from 'framer-motion'
import type { FeedbackState } from '../../game/engine/gameTypes'

interface FeedbackOverlayProps {
  feedback: FeedbackState
}

export function FeedbackOverlay({ feedback }: FeedbackOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={[
        'pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-3xl',
        feedback.correct ? 'bg-emerald-500/25' : 'bg-rose-500/30',
      ].join(' ')}
    >
      <div className="rounded-3xl bg-black/50 px-5 py-4 text-center shadow-xl sm:px-8 sm:py-6">
        <div className="mb-2 text-4xl sm:text-5xl">
          {feedback.correct ? '🎉' : '😅'}
        </div>
        <div className="text-2xl font-bold sm:text-3xl">
          {feedback.correct ? 'Správně!' : 'Škoda!'}
        </div>
        {feedback.correct ? (
          <div className="mt-2 text-lg text-arcade-yellow sm:text-xl">
            +{feedback.earnedCoins} 🪙
            {feedback.boosted ? (
              <span className="ml-1 font-extrabold text-arcade-orange">2x</span>
            ) : null}
          </div>
        ) : (
          <div className="mt-2 text-base sm:text-lg">
            {feedback.gameOver ? 'Bohužel, konec hry 💀' : 'Zkus to ještě jednou! −1 ❤️' }
          </div>
        )}
      </div>
    </motion.div>
  )
}
