import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import type { ChestReward } from '../../game/engine/gameTypes'
import { playSound } from '../../services/sound'
import { setCoinAnchor } from '../coins/coinFx'
import { INVENTORY_ITEMS } from '../game/inventoryItems'
import { getSticker } from '../../game/stickers/stickerCatalog'
import { RatingStars } from '../stickers/RatingStars'
import { buildShakeKeyframes, getRevealStyle } from '../stickers/revealStyles'
import { StickerImage } from '../stickers/StickerImage'
import { GlowBackdrop, Sparkles } from '../stickers/StickerRevealIntro'
import { Button } from '../ui/Button'

const CHEST_IMAGE = '/stickers/pirats/truhla.webp'
const OPENING_MS = 1300
const GLOW_STYLE = getRevealStyle(2)

type ChestPhase = 'closed' | 'opening' | 'open'

interface ChestRevealProps {
  chest: ChestReward
  bossName: string
  /** Applies the reward; a sticker continues in the sticker reveal. */
  onClaim: () => void
}

export function ChestReveal({ chest, bossName, onClaim }: ChestRevealProps) {
  const reducedMotion = useReducedMotion() ?? false
  const [phase, setPhase] = useState<ChestPhase>('closed')
  const [claimed, setClaimed] = useState(false)
  const sticker = chest.kind === 'sticker' ? getSticker(chest.stickerId) : undefined
  const glowStyle = sticker ? getRevealStyle(sticker.rating) : GLOW_STYLE
  const shake = useMemo(() => buildShakeKeyframes(GLOW_STYLE.shakeIntensity), [])

  useEffect(() => {
    if (phase !== 'opening') return
    playSound('revealCharge')
    const timer = window.setTimeout(
      () => {
        playSound('revealBurst')
        setPhase('open')
      },
      reducedMotion ? 0 : OPENING_MS,
    )
    return () => window.clearTimeout(timer)
  }, [phase, chest.kind, onClaim, reducedMotion])

  const claim = () => {
    if (claimed) return
    setClaimed(true)
    setCoinAnchor(
      new DOMRect(
        window.innerWidth * 0.5 - 40,
        window.innerHeight * 0.42 - 40,
        80,
        80,
      ),
    )
    onClaim()
  }

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      <div className="relative z-10 flex flex-col items-center gap-6 text-center">
        <div>
          <h1 className="text-3xl font-bold text-arcade-yellow sm:text-4xl">
            {bossName} poražen!
          </h1>
          <p className="mt-1 h-6 text-white/70">
            {phase === 'closed' && 'Klikni na truhlu a otevři ji.'}
            {phase === 'open' && (sticker ? 'V truhle byla samolepka:' : 'V truhle bylo:')}
          </p>
        </div>

        <div className="relative flex size-64 items-center justify-center sm:size-80">
          {phase === 'open' ? (
            <>
              <GlowBackdrop style={glowStyle} phase="show" reducedMotion={reducedMotion} />
              <Sparkles
                color={glowStyle.glow.particleColor}
                count={4 + glowStyle.glow.rayCount}
                visible={!reducedMotion}
              />
              {chest.kind === 'sticker' ? (
                sticker && <StickerContents sticker={sticker} />
              ) : (
                <ChestContents chest={chest} />
              )}
            </>
          ) : (
            <motion.button
              type="button"
              aria-label="Otevřít truhlu"
              disabled={phase !== 'closed'}
              onClick={() => setPhase('opening')}
              animate={
                phase === 'opening'
                  ? { x: shake.x, y: shake.y, rotate: shake.rotate, scale: [1, 1.1, 1.25] }
                  : { y: [0, -8, 0] }
              }
              transition={
                phase === 'opening'
                  ? { duration: OPENING_MS / 1000, ease: 'easeIn' }
                  : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
              }
              className="relative z-10 size-48 cursor-pointer disabled:cursor-default sm:size-60"
            >
              <StickerImage src={CHEST_IMAGE} alt="Truhla" className="size-full drop-shadow-2xl" />
            </motion.button>
          )}
        </div>

        {phase === 'open' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Button size="lg" variant="success" disabled={claimed} onClick={claim}>
              {sticker ? 'Přidat do alba' : 'Do obchodu'}
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

function StickerContents({ sticker }: { sticker: NonNullable<ReturnType<typeof getSticker>> }) {
  return (
    <motion.div
      initial={{ scale: 0.3, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 14 }}
      className="relative z-10 flex flex-col items-center gap-2 font-bold drop-shadow-lg"
    >
      <RatingStars rating={sticker.rating} />
      <StickerImage
        src={sticker.image}
        alt={sticker.name}
        className="size-40 drop-shadow-2xl sm:size-52"
      />
      <span className="text-xl text-white">{sticker.name}</span>
    </motion.div>
  )
}

function ChestContents({ chest }: { chest: Exclude<ChestReward, { kind: 'sticker' }> }) {
  const item =
    chest.kind === 'coinsAndItem'
      ? INVENTORY_ITEMS.find((entry) => entry.id === chest.itemId)
      : null

  return (
    <motion.div
      initial={{ scale: 0.3, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 14 }}
      className="relative z-10 flex flex-col items-center gap-3 font-bold drop-shadow-lg"
    >
      <div className="flex items-center gap-2 text-5xl text-arcade-yellow sm:text-6xl">
        <span>🪙</span>
        <span>+{chest.coins}</span>
      </div>
      {chest.kind === 'coinsAndItem' && item && (
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 text-4xl sm:text-5xl">
            <span>{item.icon}</span>
            <span>×{chest.itemCount}</span>
          </div>
          <span className="text-lg text-white/85">{item.name}</span>
        </div>
      )}
    </motion.div>
  )
}
