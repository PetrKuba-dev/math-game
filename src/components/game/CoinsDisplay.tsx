import { motion } from 'framer-motion'

interface CoinsDisplayProps {
  coins: number
}

export function CoinsDisplay({ coins }: CoinsDisplayProps) {
  return (
    <motion.div
      key={coins}
      initial={{ scale: 1.15 }}
      animate={{ scale: 1 }}
      className="flex items-center gap-2 rounded-2xl bg-black/25 px-4 py-2 text-xl font-bold"
      aria-label={`Mince: ${coins}`}
    >
      <span className="text-2xl">🪙</span>
      <span className="text-arcade-yellow">{coins}</span>
    </motion.div>
  )
}
