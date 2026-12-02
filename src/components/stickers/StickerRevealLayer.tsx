import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { StickerReveal } from '../../game/engine/gameTypes'
import { getEdition, getSticker } from '../../game/stickers/stickerCatalog'
import { playSound } from '../../services/sound'
import { EditionCompleteCelebration } from './EditionCompleteCelebration'
import { StickerImage } from './StickerImage'

type Phase = 'highlight' | 'fly' | 'landed' | 'celebrate' | 'done'

interface StickerRevealLayerProps {
  reveal: StickerReveal | null
  getSlotRect: (stickerId: string) => DOMRect | null
  onHiddenChange: (stickerId: string | null) => void
  onCelebratingChange: (editionId: string | null) => void
  onComplete: () => void
}

export function StickerRevealLayer({
  reveal,
  getSlotRect,
  onHiddenChange,
  onCelebratingChange,
  onComplete,
}: StickerRevealLayerProps) {
  if (!reveal) return null
  return (
    <RevealSequence
      key={reveal.stickerId}
      reveal={reveal}
      getSlotRect={getSlotRect}
      onHiddenChange={onHiddenChange}
      onCelebratingChange={onCelebratingChange}
      onComplete={onComplete}
    />
  )
}

function RevealSequence({
  reveal,
  getSlotRect,
  onHiddenChange,
  onCelebratingChange,
  onComplete,
}: {
  reveal: StickerReveal
  getSlotRect: (stickerId: string) => DOMRect | null
  onHiddenChange: (stickerId: string | null) => void
  onCelebratingChange: (editionId: string | null) => void
  onComplete: () => void
}) {
  const [phase, setPhase] = useState<Phase>('highlight')
  const [target, setTarget] = useState<{
    x: number
    y: number
    scale: number
  } | null>(null)

  useEffect(() => {
    onHiddenChange(reveal.stickerId)
    onCelebratingChange(null)

    const timers: number[] = []
    timers.push(
      window.setTimeout(() => {
        const rect = getSlotRect(reveal.stickerId)
        if (rect) {
          const centerX = window.innerWidth / 2
          const centerY = window.innerHeight / 2
          const slotCenterX = rect.left + rect.width / 2
          const slotCenterY = rect.top + rect.height / 2
          const scale = Math.max(0.35, Math.min(0.7, rect.width / 128))
          setTarget({
            x: slotCenterX - centerX,
            y: slotCenterY - centerY,
            scale,
          })
        } else {
          setTarget({ x: 0, y: -120, scale: 0.5 })
        }
        setPhase('fly')
      }, 700),
    )

    timers.push(
      window.setTimeout(() => {
        setPhase('landed')
        onHiddenChange(null)
        playSound('sticker')
      }, 1450),
    )

    timers.push(
      window.setTimeout(() => {
        if (reveal.completedEditionId) {
          setPhase('celebrate')
          onCelebratingChange(reveal.completedEditionId)
          playSound('edition')
        } else {
          setPhase('done')
          onComplete()
        }
      }, 1900),
    )

    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      onHiddenChange(null)
      onCelebratingChange(null)
    }
  }, [reveal, getSlotRect, onHiddenChange, onCelebratingChange, onComplete])

  const sticker = getSticker(reveal.stickerId)
  const completedEdition = reveal.completedEditionId
    ? getEdition(reveal.completedEditionId)
    : null

  if (!sticker || phase === 'done') return null

  return (
    <>
      <AnimatePresence>
        {phase !== 'celebrate' && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/50" />
            <motion.div
              initial={{ scale: 0.4, rotate: -12, opacity: 0 }}
              animate={
                phase === 'fly' && target
                  ? {
                      x: target.x,
                      y: target.y,
                      scale: target.scale,
                      rotate: 6,
                      opacity: 1,
                    }
                  : phase === 'landed'
                    ? {
                        x: target?.x ?? 0,
                        y: target?.y ?? 0,
                        scale: (target?.scale ?? 0.5) * 1.15,
                        rotate: 0,
                        opacity: 1,
                      }
                    : { scale: 1.15, rotate: 0, opacity: 1, x: 0, y: 0 }
              }
              transition={
                phase === 'fly'
                  ? { type: 'spring', stiffness: 160, damping: 18 }
                  : { type: 'spring', stiffness: 320, damping: 16 }
              }
              className="relative z-10 size-32 sm:size-40"
            >
              <StickerImage
                src={sticker.image}
                alt={sticker.name}
                className="size-full drop-shadow-2xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'celebrate' && completedEdition && (
          <EditionCompleteCelebration
            editionName={completedEdition.name}
            onDone={() => {
              setPhase('done')
              onCelebratingChange(null)
              onComplete()
            }}
          />
        )}
      </AnimatePresence>
    </>
  )
}
