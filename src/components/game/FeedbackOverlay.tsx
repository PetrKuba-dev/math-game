import { motion } from 'framer-motion'
import type { FeedbackState, StolenLoot } from '../../game/engine/gameTypes'
import { INVENTORY_ITEMS } from './inventoryItems'

interface FeedbackOverlayProps {
  feedback: FeedbackState
  /** Set during a boss fight. */
  bossName: string | null
}

function wrongMessage(feedback: FeedbackState, bossName: string | null): string {
  if (feedback.gameOver) return 'Bohužel, konec hry 💀'
  if (!bossName) return 'Zkus to ještě jednou! −1 ❤️'
  if (feedback.bossHpDelta > 0) return `${bossName} se vyléčil! +1 ❤️`
  if (feedback.bossHpDelta < 0) return `${bossName} utíká! −1 ❤️`
  return feedback.heartLost ? '−1 ❤️' : ''
}

function StolenNotice({ stolen }: { stolen: StolenLoot }) {
  const item =
    stolen.kind === 'item'
      ? INVENTORY_ITEMS.find((entry) => entry.id === stolen.itemId)
      : null
  return (
    <div className="mt-3 flex flex-col items-center gap-1">
      <span className="text-base text-arcade-orange sm:text-lg">Zloděj ti ukradl</span>
      <motion.span
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: [0, 1.5, 1], rotate: [-20, 10, 0], x: [0, 0, 0, 60], opacity: [1, 1, 1, 0] }}
        transition={{ duration: 1.8, times: [0, 0.25, 0.55, 1], ease: 'easeInOut' }}
        className="text-4xl font-bold sm:text-5xl"
      >
        {stolen.kind === 'item' ? item?.icon : `${stolen.amount} 🪙`}
      </motion.span>
      {item && <span className="text-sm text-white/80">{item.name}</span>}
    </div>
  )
}

export function FeedbackOverlay({ feedback, bossName }: FeedbackOverlayProps) {
  const message = feedback.correct ? '' : wrongMessage(feedback, bossName)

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
          {feedback.correct ? (bossName ? '💥' : '🎉') : '😯'}
        </div>
        <div className="text-2xl font-bold sm:text-3xl">
          {feedback.correct ? (bossName ? 'Zásah!' : 'Správně!') : 'Škoda!'}
        </div>
        {feedback.correct && bossName && (
          <div className="mt-2 text-base sm:text-lg">{bossName} −1 ❤️</div>
        )}
        {feedback.correct && feedback.earnedCoins > 0 && (
          <div
            data-coin-source
            className="mt-2 text-lg text-arcade-yellow sm:text-xl"
          >
            +{feedback.earnedCoins}{' '}
            <img
              src="/coins/coin.webp"
              alt=""
              className="inline-block size-5 align-[-0.15em] sm:size-6"
              draggable={false}
            />
            {feedback.boosted ? (
              <span className="ml-1 font-extrabold text-arcade-orange">2x</span>
            ) : null}
          </div>
        )}
        {message && <div className="mt-2 text-base sm:text-lg">{message}</div>}
        {feedback.stolen && <StolenNotice stolen={feedback.stolen} />}
      </div>
    </motion.div>
  )
}
