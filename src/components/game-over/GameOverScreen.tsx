import { motion } from 'framer-motion'
import type { GameState } from '../../game/engine/gameTypes'
import { Button } from '../ui/Button'
import { SoundToggle } from '../ui/SoundToggle'

interface GameOverScreenProps {
  state: GameState
  onRestart: () => void
  onToggleSound: () => void
}

export function GameOverScreen({
  state,
  onRestart,
  onToggleSound,
}: GameOverScreenProps) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="absolute right-4 top-4">
        <SoundToggle enabled={state.soundEnabled} onToggle={onToggleSound} />
      </div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="rounded-3xl bg-black/35 px-8 py-10 glow-soft"
      >
        <div className="text-6xl mb-3">💀</div>
        <h1 className="text-4xl font-bold text-arcade-pink">Konec hry</h1>
        <p className="mt-2 text-white/70">Došly ti životy. Zkus to znovu!</p>

        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          <Stat label="Dosažený level" value={state.level} />
          <Stat label="Nejlepší level" value={state.bestLevel} />
          <Stat label="Správně" value={state.stats.correct} />
          <Stat label="Špatně" value={state.stats.wrong} />
          <Stat label="Získané mince" value={state.stats.coinsEarned} wide />
        </div>

        <Button size="lg" className="mt-8 min-w-52" onClick={onRestart}>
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
