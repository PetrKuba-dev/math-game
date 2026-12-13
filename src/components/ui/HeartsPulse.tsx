import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { GamePhase } from '../../game/engine/gameTypes'

interface HeartsPulseProps {
  hearts: number
  phase: GamePhase
}

type PulseKind = 'damage' | 'heal'

const RUN_PHASES: GamePhase[] = ['playing', 'feedback', 'shop']

/**
 * Full-screen edge pulse: red when a heart is lost, green when one is restored.
 * Lives in App so it survives screen changes (shop potion, last heart -> game over).
 */
export function HeartsPulse({ hearts, phase }: HeartsPulseProps) {
  const [pulse, setPulse] = useState<{ id: number; kind: PulseKind } | null>(
    null,
  )
  const prev = useRef({ hearts, phase })

  useEffect(() => {
    const before = prev.current
    prev.current = { hearts, phase }
    // Ignore hearts resets from starting / continuing / leaving a run.
    if (!RUN_PHASES.includes(before.phase)) return
    if (!RUN_PHASES.includes(phase) && phase !== 'gameOver') return
    if (hearts === before.hearts) return
    setPulse((p) => ({
      id: (p?.id ?? 0) + 1,
      kind: hearts < before.hearts ? 'damage' : 'heal',
    }))
  }, [hearts, phase])

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      <AnimatePresence>
        {pulse && (
          <motion.div
            key={pulse.id}
            className={
              pulse.kind === 'damage' ? 'edge-pulse-damage' : 'edge-pulse-heal'
            }
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 1, 0.25, 0.8, 0],
            }}
            transition={{
              duration: pulse.kind === 'damage' ? 0.8 : 1.1,
              times: [0, 0.18, 0.45, 0.62, 1],
              ease: 'easeOut',
            }}
            onAnimationComplete={() =>
              setPulse((p) => (p && p.id === pulse.id ? null : p))
            }
            style={{ position: 'absolute', inset: 0 }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
