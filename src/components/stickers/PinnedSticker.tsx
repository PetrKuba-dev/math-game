import { motion } from 'framer-motion'
import { getSticker } from '../../game/stickers/stickerCatalog'
import { StickerImage } from './StickerImage'

interface PinnedStickerProps {
  stickerId: string | null
  size?: 'sm' | 'md'
}

export function PinnedSticker({ stickerId, size = 'md' }: PinnedStickerProps) {
  if (!stickerId) return null
  const sticker = getSticker(stickerId)
  if (!sticker) return null

  return (
    <motion.div
      key={sticker.id}
      initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
      animate={{ scale: 1, opacity: 1, rotate: 6 }}
      className={`pointer-events-none absolute -right-5 -top-12 z-40 size-30 sm:size-40 ${size === 'sm' ? 'lg:size-40' : 'lg:size-50'}`}
      aria-hidden
    >
      <StickerImage
        src={sticker.image}
        alt={sticker.name}
        className="size-full drop-shadow-lg"
      />
    {/* <span
      className="pointer-events-none absolute -right-[8%] -top-[8%] text-[20px] sm:text-[28px] drop-shadow"
      aria-hidden
    >
      📌
    </span> */}
    </motion.div>
  )
}
