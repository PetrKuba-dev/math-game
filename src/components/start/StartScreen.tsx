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
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 p-4 text-center sm:gap-8 sm:p-6">
      <div className="absolute right-4 top-4">
        <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} />
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="float-soft"
      >
        <div className="mb-4 text-6xl sm:text-7xl">🧮</div>
        <h1 className="text-4xl font-bold text-arcade-yellow drop-shadow-lg sm:text-5xl md:text-6xl">
          Math Survival
        </h1>
        <p className="mt-4 max-w-md text-base text-white/80 sm:text-lg">
          Počítej, sbírej mince a vydrž co nejdéle!
        </p>
      </motion.div>

      <div className="rounded-2xl bg-black/30 px-6 py-3 text-arcade-cyan">
        Nejlepší level:{' '}
        <span className="font-bold text-white">{bestLevel || '—'}</span>
      </div>

      <Button size="lg" onClick={onStart} className="min-w-56">
        Hrát
      </Button>
    </div>
  )
}
