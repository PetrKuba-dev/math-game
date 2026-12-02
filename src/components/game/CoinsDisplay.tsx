import { motion } from 'framer-motion'

interface CoinsDisplayProps {
  coins: number
  className?: string
}

export function CoinsDisplay({ coins, className }: CoinsDisplayProps) {
  return (
    <motion.div
      key={coins}
      initial={{ scale: 1.15 }}
      animate={{ scale: 1 }}
      className={`flex items-center gap-2 rounded-2xl bg-black/25 px-3 py-2 text-lg font-bold sm:px-4 sm:text-xl ${className}`}
      aria-label={`Mince: ${coins}`}
    >
      <span className="text-2xl">🪙</span>
      <span className="text-arcade-yellow">{coins}</span>
    </motion.div>
  )
}
