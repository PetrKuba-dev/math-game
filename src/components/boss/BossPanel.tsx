import { motion, useAnimationControls } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { getBoss, type BossDef } from '../../game/boss/bossConfig'
import type { BossState } from '../../game/engine/gameTypes'

/** Boss picture with an emoji fallback until the image file exists. */
function BossImage({ def, className = '' }: { def: BossDef; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <span
        role="img"
        aria-label={def.name}
        className={`flex items-center justify-center text-6xl lg:text-8xl ${className}`}
      >
        {def.icon}
      </span>
    )
  }
  return (
    <img
      src={def.image}
      alt={def.name}
      draggable={false}
      onError={() => setFailed(true)}
      className={`select-none object-contain drop-shadow-2xl ${className}`}
    />
  )
}

export function BossPanel({ boss }: { boss: BossState }) {
  const def = getBoss(boss.id)
  const controls = useAnimationControls()
  const prevHp = useRef(boss.hp)

  useEffect(() => {
    if (boss.hp < prevHp.current) {
      const hit = controls.start({
        x: [0, -10, 9, -6, 3, 0],
        rotate: [0, -5, 4, -2, 0],
        filter: ['brightness(1)', 'brightness(2.2)', 'brightness(1)'],
        transition: { duration: 0.45, ease: 'easeOut' },
      })
      if (boss.hp <= 0) {
        // Last heart gone: after the hit the boss hops up and drops out of view.
        void hit.then(() =>
          controls.start({
            y: [0, -48, 360],
            rotate: [0, -10, 35],
            opacity: [1, 1, 0],
            transition: {
              duration: 0.95,
              times: [0, 0.35, 1],
              ease: ['easeOut', 'easeIn'],
            },
          }),
        )
      }
    } else if (boss.hp > prevHp.current) {
      void controls.start({
        scale: [1, 1.15, 1],
        filter: ['hue-rotate(0deg)', 'hue-rotate(90deg)', 'hue-rotate(0deg)'],
        transition: { duration: 0.6, ease: 'easeOut' },
      })
    }
    prevHp.current = boss.hp
  }, [boss.hp, controls])

  return (
    <motion.aside
      data-coin-target="boss"
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      className="glow-boss flex h-full items-center gap-4 rounded-3xl bg-black/30 p-3 lg:flex-col lg:self-start lg:p-4 lg:text-center"
    >
      <motion.div animate={controls} className="size-20 shrink-0 lg:size-44">
        <BossImage def={def} className="size-full" />
      </motion.div>
      <div className="flex min-w-0 flex-col gap-1 lg:items-center">
        <h2 className="text-xl font-bold text-arcade-red sm:text-2xl">{def.name}</h2>
        <div
          className="flex flex-wrap gap-1"
          aria-label={`Srdce bosse: ${boss.hp} z ${boss.maxHp}`}
        >
          {Array.from({ length: boss.maxHp }, (_, index) => {
            const filled = index < boss.hp
            return (
              <motion.span
                key={index}
                animate={filled ? { scale: 1, opacity: 1 } : { scale: 0.85, opacity: 0.35 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                className="text-xl sm:text-2xl"
              >
                {filled ? '❤️' : '🖤'}
              </motion.span>
            )
          })}
        </div>
        <p className="text-sm text-white/75">{def.rule}</p>
      </div>
    </motion.aside>
  )
}
