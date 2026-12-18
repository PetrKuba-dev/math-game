import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { StickerReveal } from '../../game/engine/gameTypes'
import { getStickerPlacement } from '../../game/stickers/albumLayout'
import {
  getEdition,
  getSticker,
  getStickersForEdition,
} from '../../game/stickers/stickerCatalog'
import { preloadImage, preloadImagesWhenIdle } from '../../services/imagePreload'
import { playSound } from '../../services/sound'
import { EditionCompleteCelebration } from './EditionCompleteCelebration'
import { StickerImage } from './StickerImage'
import { StickerRevealIntro } from './StickerRevealIntro'

type Phase = 'intro' | 'highlight' | 'fly' | 'landed' | 'celebrate' | 'done'

interface StickerRevealLayerProps {
  reveal: StickerReveal | null
  getSlotRect: (stickerId: string) => DOMRect | null
  onHiddenChange: (stickerId: string | null) => void
  onCelebratingChange: (editionId: string | null) => void
  onAddToAlbum: (editionId: string) => void
  onComplete: () => void
}

function getSlotRotation(stickerId: string, editionId: string): number {
  const index = getEdition(editionId)?.stickerIds.indexOf(stickerId) ?? -1
  return index >= 0 ? getStickerPlacement(editionId, index).rotate : 0
}

export function StickerRevealLayer({
  reveal,
  getSlotRect,
  onHiddenChange,
  onCelebratingChange,
  onAddToAlbum,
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
      onAddToAlbum={onAddToAlbum}
      onComplete={onComplete}
    />
  )
}

function RevealSequence({
  reveal,
  getSlotRect,
  onHiddenChange,
  onCelebratingChange,
  onAddToAlbum,
  onComplete,
}: {
  reveal: StickerReveal
  getSlotRect: (stickerId: string) => DOMRect | null
  onHiddenChange: (stickerId: string | null) => void
  onCelebratingChange: (editionId: string | null) => void
  onAddToAlbum: (editionId: string) => void
  onComplete: () => void
}) {
  const skipIntro = reveal.skipIntro === true
  const [phase, setPhase] = useState<Phase>(skipIntro ? 'highlight' : 'intro')
  const [albumInsertStarted, setAlbumInsertStarted] = useState(skipIntro)

  // Decode the revealed sticker and the target album page before the album mounts.
  useEffect(() => {
    const sticker = getSticker(reveal.stickerId)
    if (sticker) preloadImage(sticker.image)
    return preloadImagesWhenIdle(
      getStickersForEdition(reveal.editionId).map((s) => s.thumbnail),
    )
  }, [reveal.stickerId, reveal.editionId])

  useEffect(() => {
    if (skipIntro) onAddToAlbum(reveal.editionId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [target, setTarget] = useState<{
    x: number
    y: number
    scale: number
    rotate: number
  } | null>(null)

  useEffect(() => {
    if (!albumInsertStarted) return

    onHiddenChange(reveal.stickerId)
    onCelebratingChange(null)

    const timers: number[] = []
    timers.push(
      window.setTimeout(() => {
        const rect = getSlotRect(reveal.stickerId)
        const rotate = getSlotRotation(reveal.stickerId, reveal.editionId)
        if (rect) {
          const centerX = window.innerWidth / 2
          const centerY = window.innerHeight / 2
          const slotCenterX = rect.left + rect.width / 2
          const slotCenterY = rect.top + rect.height / 2
          // The bounding box of a tilted slot is wider than the slot itself.
          const radians = (Math.abs(rotate) * Math.PI) / 180
          const slotWidth = rect.width / (Math.cos(radians) + Math.sin(radians))
          const scale = Math.max(0.3, Math.min(0.9, slotWidth / 128))
          setTarget({
            x: slotCenterX - centerX,
            y: slotCenterY - centerY,
            scale,
            rotate,
          })
        } else {
          setTarget({ x: 0, y: -120, scale: 0.5, rotate: 0 })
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
  }, [
    albumInsertStarted,
    reveal,
    getSlotRect,
    onHiddenChange,
    onCelebratingChange,
    onComplete,
  ])

  const sticker = getSticker(reveal.stickerId)
  const edition = getEdition(reveal.editionId)
  const completedEdition = reveal.completedEditionId
    ? getEdition(reveal.completedEditionId)
    : null

  if (!sticker || phase === 'done') return null

  const handleIntroConfirm = () => {
    onAddToAlbum(reveal.editionId)
    setPhase('highlight')
    setAlbumInsertStarted(true)
  }

  const showFlyLayer =
    phase === 'highlight' || phase === 'fly' || phase === 'landed'

  return (
    <>
      <AnimatePresence>
        {phase === 'intro' && (
          <StickerRevealIntro
            key="intro"
            sticker={sticker}
            edition={edition ?? null}
            onConfirm={handleIntroConfirm}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFlyLayer && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/50" />
            <motion.div
              initial={{ scale: 1.12, rotate: 0, opacity: 1 }}
              animate={
                phase === 'fly' && target
                  ? {
                      x: target.x,
                      y: target.y,
                      scale: target.scale,
                      rotate: target.rotate + 8,
                      opacity: 1,
                    }
                  : phase === 'landed'
                    ? {
                        x: target?.x ?? 0,
                        y: target?.y ?? 0,
                        scale: (target?.scale ?? 0.5) * 1.15,
                        rotate: target?.rotate ?? 0,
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
