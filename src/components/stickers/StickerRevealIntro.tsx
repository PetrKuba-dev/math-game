import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import type { Sticker, StickerEdition } from '../../game/engine/gameTypes'
import { playSound } from '../../services/sound'
import { Button } from '../ui/Button'
import { RatingStars } from './RatingStars'
import { getRevealStyle, type RevealStyle } from './revealStyles'
import { StickerImage } from './StickerImage'

type IntroPhase = 'charge' | 'burst' | 'show'

interface StickerRevealIntroProps {
  sticker: Sticker
  edition: StickerEdition | null
  onConfirm: () => void
}

function buildShakeKeyframes(intensity: number, steps = 12) {
  const x: number[] = []
  const y: number[] = []
  const rotate: number[] = []
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1)
    const amp = intensity * (2 + t * 6)
    const sign = i % 2 === 0 ? 1 : -1
    x.push(sign * amp * (0.4 + Math.sin(i * 2.1) * 0.6))
    y.push(-sign * amp * (0.3 + Math.cos(i * 1.7) * 0.5))
    rotate.push(sign * amp * 0.35)
  }
  x.push(0)
  y.push(0)
  rotate.push(0)
  return { x, y, rotate }
}

function GlowBackdrop({
  style,
  phase,
  reducedMotion,
}: {
  style: RevealStyle
  phase: IntroPhase
  reducedMotion: boolean
}) {
  const { glow } = style
  const scale =
    phase === 'charge' ? 0.7 + glow.intensity * 0.15 : 1 + glow.intensity * 0.2

  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      aria-hidden
    >
      <motion.div
        className="absolute size-56 rounded-full sm:size-90"
        style={{
          background: glow.halo,
          filter: `blur(${12 + glow.intensity * 6}px)`,
          opacity: phase === 'show' ? 0.95 : 0.55,
        }}
        animate={
          reducedMotion
            ? { scale: 1, opacity: 0.8 }
            : {
                scale: [scale * 0.92, scale * 1.08, scale * 0.95],
                opacity: phase === 'charge' ? [0.4, 0.7, 0.5] : [0.7, 1, 0.85],
              }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 1.2 / glow.intensity, repeat: Infinity, ease: 'easeInOut' }
        }
      />
      <motion.div
        className="absolute size-64 rounded-full sm:size-130"
        style={{
          background: glow.rays,
          opacity: phase === 'show' ? 0.45 : 0.25,
          WebkitMaskImage:
            'radial-gradient(circle, transparent 28%, black 45%, transparent 72%)',
          maskImage:
            'radial-gradient(circle, transparent 28%, black 45%, transparent 72%)',
          filter: glow.animateHue ? undefined : `blur(${2 + glow.intensity}px)`,
        }}
        animate={
          reducedMotion
            ? { rotate: 0 }
            : glow.animateHue
              ? { rotate: 360, filter: ['hue-rotate(0deg)', 'hue-rotate(360deg)'] }
              : { rotate: 360 }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : {
                rotate: {
                  duration: 8 / glow.intensity,
                  repeat: Infinity,
                  ease: 'linear',
                },
                filter: glow.animateHue
                  ? { duration: 4, repeat: Infinity, ease: 'linear' }
                  : undefined,
              }
        }
      />
    </div>
  )
}

function Sparkles({
  color,
  count,
  visible,
}: {
  color: string
  count: number
  visible: boolean
}) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, id) => {
        const angle = (id / count) * Math.PI * 2
        const radius = 140 + (id % 5) * 18
        return {
          id,
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
          delay: (id % 6) * 0.08,
          size: 3 + (id % 3),
        }
      }),
    [count],
  )

  if (!visible) return null

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: color,
            boxShadow: `0 0 6px ${color}`,
          }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
          animate={{
            opacity: [0, 1, 0],
            x: [0, p.x],
            y: [0, p.y],
            scale: [0, 1.2, 0],
          }}
          transition={{
            duration: 1.4,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

export function StickerRevealIntro({
  sticker,
  edition,
  onConfirm,
}: StickerRevealIntroProps) {
  const reducedMotion = useReducedMotion() ?? false
  const style = getRevealStyle(sticker.rating)
  const [phase, setPhase] = useState<IntroPhase>(
    reducedMotion ? 'show' : 'charge',
  )
  const [confirmed, setConfirmed] = useState(false)
  const [flash, setFlash] = useState(0)
  const shake = useMemo(
    () => buildShakeKeyframes(style.shakeIntensity),
    [style.shakeIntensity],
  )

  useEffect(() => {
    if (reducedMotion) {
      playSound('revealBurst')
      return
    }

    const timers: number[] = []
    playSound('revealCharge')

    // Fake flashes near the end of charge for higher ratings
    if (style.fakeFlashes > 0) {
      for (let i = 0; i < style.fakeFlashes; i++) {
        const at =
          style.chargeMs * (0.55 + (0.3 * (i + 1)) / (style.fakeFlashes + 1))
        timers.push(
          window.setTimeout(() => {
            setFlash(0.35)
            window.setTimeout(() => setFlash(0), 80)
          }, at),
        )
      }
    }

    timers.push(
      window.setTimeout(() => {
        setPhase('burst')
        setFlash(0.8)
        playSound('revealBurst')
      }, style.chargeMs),
    )

    timers.push(
      window.setTimeout(() => {
        setFlash(0)
        setPhase('show')
      }, style.chargeMs + style.burstMs),
    )

    return () => {
      for (const timer of timers) window.clearTimeout(timer)
    }
  }, [reducedMotion, style.chargeMs, style.burstMs, style.fakeFlashes])

  const handleConfirm = () => {
    if (confirmed || phase !== 'show') return
    setConfirmed(true)
    onConfirm()
  }

  const showDetails = phase === 'show'

  return (
    <motion.div
      className="fixed inset-0 z-[110] flex flex-col items-center justify-center px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      <motion.div
        className="pointer-events-none absolute inset-0 bg-white"
        animate={{ opacity: flash }}
        transition={{ duration: 0.08 }}
        aria-hidden
      />

      <div className="relative z-10 flex w-full max-w-full flex-col items-center gap-10">
        <AnimatePresence>
          {showDetails && (
            <motion.div
              className="flex flex-col items-center gap-1 text-center"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            >
              <RatingStars rating={sticker.rating} className="mb-1" />
              <h2 className="text-2xl font-bold text-white drop-shadow-lg sm:text-3xl">
                {sticker.name}
              </h2>
              {edition && (
                <p className="text-sm font-medium tracking-wide text-white/55 sm:text-base">
                  {edition.name}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative flex size-48 items-center justify-center sm:size-90">
          <GlowBackdrop
            style={style}
            phase={phase}
            reducedMotion={reducedMotion}
          />
          <Sparkles
            color={style.glow.particleColor}
            count={4 + style.glow.rayCount}
            visible={phase === 'show' && !reducedMotion}
          />

          {phase === 'burst' && !reducedMotion && (
            <motion.div
              className="absolute size-40 rounded-full border-2 border-white/80 sm:size-48"
              initial={{ scale: 0.4, opacity: 1 }}
              animate={{ scale: 2.4, opacity: 0 }}
              transition={{ duration: style.burstMs / 1000, ease: 'easeOut' }}
              aria-hidden
            />
          )}

          <motion.div
            className="relative z-10 size-36 sm:size-70"
            initial={
              reducedMotion
                ? { scale: 1, opacity: 1 }
                : { scale: 0.45, opacity: 0, rotate: -8 }
            }
            animate={
              reducedMotion
                ? { scale: 1, opacity: 1, x: 0, y: 0, rotate: 0 }
                : phase === 'charge'
                  ? {
                      scale: [0.55, 0.85, 1.05],
                      opacity: 1,
                      x: shake.x,
                      y: shake.y,
                      rotate: shake.rotate,
                    }
                  : phase === 'burst'
                    ? { scale: 1.35, opacity: 1, x: 0, y: 0, rotate: 0 }
                    : {
                        scale: 1.12,
                        opacity: 1,
                        x: 0,
                        y: [0, -6, 0],
                        rotate: 0,
                      }
            }
            transition={
              reducedMotion
                ? { duration: 0.3 }
                : phase === 'charge'
                  ? {
                      scale: {
                        duration: style.chargeMs / 1000,
                        ease: 'easeIn',
                      },
                      x: {
                        duration: style.chargeMs / 1000,
                        ease: 'easeIn',
                      },
                      y: {
                        duration: style.chargeMs / 1000,
                        ease: 'easeIn',
                      },
                      rotate: {
                        duration: style.chargeMs / 1000,
                        ease: 'easeIn',
                      },
                      opacity: { duration: 0.2 },
                    }
                  : phase === 'burst'
                    ? { type: 'spring', stiffness: 380, damping: 14 }
                    : {
                        scale: { type: 'spring', stiffness: 260, damping: 16 },
                        y: {
                          duration: 2.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        },
                      }
            }
          >
            <StickerImage
              src={sticker.image}
              alt={sticker.name}
              silhouette={phase === 'charge'}
              className={[
                'size-full drop-shadow-2xl transition-[filter] duration-150',
                phase === 'charge' ? '!opacity-70' : '',
              ].join(' ')}
            />
          </motion.div>
        </div>

        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 20 }}
            >
              <Button
                size="lg"
                variant="success"
                disabled={confirmed}
                onClick={handleConfirm}
                className="min-w-48 shadow-xl shadow-emerald-500/30"
              >
                Přidat do alba
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
