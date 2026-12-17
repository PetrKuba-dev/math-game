import { motion } from 'framer-motion'
import type { GameState } from '../../game/engine/gameTypes'
import { getTotalProgress } from '../../game/stickers/collection'
import { CoinWallet } from '../coins/CoinWallet'
import { HeartsDisplay } from '../game/HeartsDisplay'
import { AlbumButton } from '../stickers/AlbumButton'
import { ExitGameButton } from '../ui/ExitGameButton'
import { SoundToggle } from '../ui/SoundToggle'

interface BossChoiceScreenProps {
  state: GameState
  onFight: () => void
  onSkip: () => void
  onToggleSound: () => void
  onExitGame: () => void
  onOpenAlbum: () => void
}

export function BossChoiceScreen({
  state,
  onFight,
  onSkip,
  onToggleSound,
  onExitGame,
  onOpenAlbum,
}: BossChoiceScreenProps) {
  const progress = getTotalProgress(state.collection)

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 p-4 text-center sm:p-6">
      <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-6 sm:top-6">
        <AlbumButton owned={progress.owned} total={progress.total} onClick={onOpenAlbum} />
        <SoundToggle enabled={state.soundEnabled} onToggle={onToggleSound} />
        <ExitGameButton onExit={onExitGame} />
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-2xl rounded-3xl pb-0 bg-black/35 px-5 py-8 glow-soft sm:px-8 sm:py-10"
      >
        <h1 className="text-3xl font-bold text-arcade-yellow sm:text-4xl">
          Level {state.level} hotov!
        </h1>
        <p className="mt-2 text-white/70">
          Na levelu {state.level + 1} čeká boss. Utkáš se s ním?
        </p>

        <div className="mt-4 flex items-center justify-center gap-4">
          <HeartsDisplay hearts={state.hearts} />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <ChoiceCard
            icon="⚔️"
            title="Bojovat s bossem"
            text="Poraz ho a otevři truhlu s pokladem."
            className="bg-arcade-red/80 glow-boss hover:bg-arcade-red"
            onClick={onFight}
          />
          <ChoiceCard
            icon="🛒"
            title="Rovnou do obchodu"
            text="Proplížíš se kolem."
            className="bg-white/10 hover:bg-white/20"
            onClick={onSkip}
          />
        </div>
      </motion.div>

      <CoinWallet coins={state.coins} variant="floor" />
    </div>
  )
}

function ChoiceCard({
  icon,
  title,
  text,
  className,
  onClick,
}: {
  icon: string
  title: string
  text: string
  className: string
  onClick: () => void
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`flex cursor-pointer flex-col items-center gap-2 rounded-3xl px-4 py-6 text-white transition-colors ${className}`}
    >
      <span className="text-5xl">{icon}</span>
      <span className="text-xl font-bold sm:text-2xl">{title}</span>
      <span className="text-sm text-white/80">{text}</span>
    </motion.button>
  )
}
