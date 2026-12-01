import { motion } from 'framer-motion'
import type { FeedbackState, MathTask } from '../../game/engine/gameTypes'

interface FeedbackOverlayProps {
  feedback: FeedbackState
  task: MathTask | null
}

export function FeedbackOverlay({ feedback, task }: FeedbackOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={[
        'pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-3xl',
        feedback.correct ? 'bg-emerald-500/25' : 'bg-rose-500/30',
      ].join(' ')}
    >
      <div className="rounded-3xl bg-black/50 px-8 py-6 text-center shadow-xl">
        <div className="text-5xl mb-2">{feedback.correct ? '🎉' : '😅'}</div>
        <div className="text-3xl font-bold">
          {feedback.correct ? 'Správně!' : 'Škoda!'}
        </div>
        {feedback.correct ? (
          <div className="mt-2 text-arcade-yellow text-xl">+{feedback.earnedCoins} 🪙</div>
        ) : (
          <div className="mt-2 text-lg">
            Správně je:{' '}
            <span className="font-bold text-arcade-yellow">
              {task ? String(task.answer) : '?'}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  )
}
