import { motion } from 'framer-motion'
import type { CollectionState } from '../../game/engine/gameTypes'
import { getTotalProgress } from '../../game/stickers/collection'
import { Button } from '../ui/Button'
import { SoundToggle } from '../ui/SoundToggle'
import { AlbumButton } from '../stickers/AlbumButton'
import { PinnedSticker } from '../stickers/PinnedSticker'

interface StartScreenProps {
  bestLevel: number
  soundEnabled: boolean
  collection: CollectionState
  savedLevel: number | null
  onStart: () => void
  onContinue: () => void
  onToggleSound: () => void
  onOpenAlbum: () => void
}

export function StartScreen({
  bestLevel,
  soundEnabled,
  collection,
  savedLevel,
  onStart,
  onContinue,
  onToggleSound,
  onOpenAlbum,
}: StartScreenProps) {
  const progress = getTotalProgress(collection)

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 p-4 text-center sm:gap-8 sm:p-6">
      <div className="absolute right-4 sm:right-6 top-4 sm:top-6 flex items-center gap-2">
        <AlbumButton
          owned={progress.owned}
          total={progress.total}
          onClick={onOpenAlbum}
        />
        <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} />
      </div>
      
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="float-soft drop-shadow-lg"
      >
        <div className="mb-4 text-6xl sm:text-7xl">🧮</div>
        <h1 className="text-5xl font-bold text-arcade-yellow drop-shadow-lg sm:text-6xl md:text-7xl">
          POČÍTÁNÍ<br />
          <span className="text-5xl text-arcade-red -mt-0 block">
            pro Rozárku
            <span className="text-arcade-red text-5xl">!</span>
          </span>
        </h1>
        <p className="mt-4 max-w-md text-base text-white/80 sm:text-lg">
          Počítej, sbírej samolepky a vydrž co nejdéle!
        </p>
      </motion.div>

      <div className="relative flex flex-col items-center gap-4">
        <div className="absolute -right-10 sm:-right-50 md:-right-60 lg:-right-70 -top-50 sm:-top-58 scale-110">
          <PinnedSticker stickerId={collection.pinnedStickerId} />
        </div>
        <div className="rounded-2xl bg-black/30 px-6 py-3 text-arcade-cyan flex items-center gap-2">
          Nejlepší level:{' '}
          <span className="text-3xl font-bold text-arcade-bg bg-arcade-yellow px-4 py-2 rounded-full">{bestLevel || '—'}</span>
        </div>

        <div className="flex flex-col items-center gap-4">
          {savedLevel !== null && (
            <Button size="lg" onClick={onContinue} className="min-w-56">
              Pokračovat (level {savedLevel})
            </Button>
          )}
          <Button
            size="lg"
            variant={savedLevel !== null ? 'secondary' : 'primary'}
            onClick={onStart}
            className="min-w-56"
          >
            {savedLevel !== null ? 'Nová hra' : 'Hrát'}
          </Button>
        </div>
      </div>
    </div>
  )
}
