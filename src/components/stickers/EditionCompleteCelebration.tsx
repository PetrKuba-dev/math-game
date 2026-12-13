import { motion } from 'framer-motion'
import { useState } from 'react'

interface Particle {
  id: number
  x: number
  delay: number
  emoji: string
  rotate: number
}

interface EditionCompleteCelebrationProps {
  editionName: string
  onDone: () => void
}

const EMOJIS = ['🎉', '⭐', '✨', '🎊', '💫', '🌟']

export function EditionCompleteCelebration({
  editionName,
  onDone,
}: EditionCompleteCelebrationProps) {
  const [particles] = useState<Particle[]>(() =>
    Array.from({ length: 24 }, (_, id) => ({
      id,
      x: Math.random() * 100,
      delay: Math.random() * 0.4,
      emoji: EMOJIS[id % EMOJIS.length]!,
      rotate: Math.random() * 360,
    })),
  )

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[150] overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onAnimationComplete={() => {
        window.setTimeout(onDone, 1600)
      }}
    >
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className="absolute text-2xl sm:text-3xl"
          style={{ left: `${particle.x}%`, top: '-10%' }}
          initial={{ y: 0, opacity: 1, rotate: particle.rotate }}
          animate={{
            y: '120vh',
            opacity: [1, 1, 0],
            rotate: particle.rotate + 180,
          }}
          transition={{
            duration: 1.8,
            delay: particle.delay,
            ease: 'easeIn',
          }}
        >
          {particle.emoji}
        </motion.span>
      ))}

      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
      >
        <div className="rounded-3xl bg-black/70 px-6 py-5 text-center shadow-2xl ring-4 ring-arcade-yellow sm:px-10 sm:py-7">
          <div className="mb-2 text-4xl sm:text-5xl">⭐</div>
          <div className="text-2xl font-bold text-arcade-yellow sm:text-3xl">
            EDICE DOKONČENA!
          </div>
          <div className="mt-2 text-base text-white/80 sm:text-lg">
            {editionName}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
