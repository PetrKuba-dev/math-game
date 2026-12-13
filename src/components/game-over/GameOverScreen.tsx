import { motion } from 'framer-motion'
import type { GameState } from '../../game/engine/gameTypes'
import { getTotalProgress } from '../../game/stickers/collection'
import { AlbumButton } from '../stickers/AlbumButton'
import { Button } from '../ui/Button'
import { SoundToggle } from '../ui/SoundToggle'

interface GameOverScreenProps {
  state: GameState
  onRestart: () => void
  onToggleSound: () => void
  onOpenAlbum: () => void
}

export function GameOverScreen({
  state,
  onRestart,
  onToggleSound,
  onOpenAlbum,
}: GameOverScreenProps) {
  const progress = getTotalProgress(state.collection)

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 p-4 text-center sm:p-6">
      <div className="absolute right-4 sm:right-6 top-4 sm:top-6 flex items-center gap-2">
        <AlbumButton
          owned={progress.owned}
          total={progress.total}
          onClick={onOpenAlbum}
        />
        <SoundToggle enabled={state.soundEnabled} onToggle={onToggleSound} />
      </div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md rounded-3xl bg-black/35 px-5 py-8 glow-soft sm:px-8 sm:py-10"
      >
        <div className="mb-3 text-5xl sm:text-6xl">💀</div>
        <h1 className="text-3xl font-bold text-arcade-pink sm:text-4xl">Konec hry</h1>
        <p className="mt-2 text-white/70">Došly ti životy. Zkus to znovu!</p>

        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          <Stat label="Dosažený level" value={state.level} />
          <Stat label="Nejlepší level" value={state.bestLevel} />
          <Stat label="Správně" value={state.stats.correct} />
          <Stat label="Špatně" value={state.stats.wrong} />
          <Stat label="Získané mince" value={state.stats.coinsEarned} wide />
        </div>

        <Button size="lg" className="mt-8 w-full min-w-52 sm:w-auto" onClick={onRestart}>
          Hrát znovu
        </Button>
      </motion.div>
    </div>
  )
}

function Stat({
  label,
  value,
  wide,
}: {
  label: string
  value: number
  wide?: boolean
}) {
  return (
    <div
      className={[
        'rounded-2xl bg-white/10 px-4 py-3',
        wide ? 'col-span-2' : '',
      ].join(' ')}
    >
      <div className="text-xs uppercase tracking-wide text-white/60">{label}</div>
      <div className="text-2xl font-bold text-arcade-yellow">{value}</div>
    </div>
  )
}
