import { motion } from 'framer-motion'
import { Button } from '../ui/Button'
import { SoundToggle } from '../ui/SoundToggle'

interface StartScreenProps {
  bestLevel: number
  soundEnabled: boolean
  onStart: () => void
  onToggleSound: () => void
}

export function StartScreen({
  bestLevel,
  soundEnabled,
  onStart,
  onToggleSound,
}: StartScreenProps) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-8 p-6 text-center">
      <div className="absolute right-4 top-4">
        <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} />
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="float-soft"
      >
        <div className="text-7xl mb-4">🧮</div>
        <h1 className="text-5xl sm:text-6xl font-bold text-arcade-yellow drop-shadow-lg">
          Math Survival
        </h1>
        <p className="mt-4 max-w-md text-lg text-white/80">
          Počítej, sbírej mince a vydrž co nejdéle!
        </p>
      </motion.div>

      <div className="rounded-2xl bg-black/30 px-6 py-3 text-arcade-cyan">
        Nejlepší level: <span className="font-bold text-white">{bestLevel || '—'}</span>
      </div>

      <Button size="lg" onClick={onStart} className="min-w-56">
        Hrát
      </Button>
    </div>
  )
}
