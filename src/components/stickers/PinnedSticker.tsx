import { motion } from 'framer-motion'
import { getSticker } from '../../game/stickers/stickerCatalog'
import { StickerImage } from './StickerImage'

interface PinnedStickerProps {
  stickerId: string | null
}

export function PinnedSticker({ stickerId }: PinnedStickerProps) {
  if (!stickerId) return null
  const sticker = getSticker(stickerId)
  if (!sticker) return null

  return (
    <motion.div
      key={sticker.id}
      initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
      animate={{ scale: 1, opacity: 1, rotate: 6 }}
      className="pointer-events-none absolute -right-2 -top-3 z-99 size-16 sm:size-24 lg:size-28"
      aria-hidden
    >
      <StickerImage
        src={sticker.image}
        alt={sticker.name}
        className="size-full drop-shadow-lg"
      />
    </motion.div>
  )
}
