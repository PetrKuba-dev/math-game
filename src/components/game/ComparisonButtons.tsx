import type { ComparisonSign } from '../../game/engine/gameTypes'
import { Button } from '../ui/Button'

interface ComparisonButtonsProps {
  disabled?: boolean
  onSelect: (value: ComparisonSign) => void
}

const OPTIONS: ComparisonSign[] = ['<', '=', '>']

export function ComparisonButtons({ disabled, onSelect }: ComparisonButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-4">
      {OPTIONS.map((option) => (
        <Button
          key={option}
          size="lg"
          variant="secondary"
          disabled={disabled}
          className="min-h-16 min-w-16 text-3xl sm:min-h-20 sm:min-w-20 sm:text-4xl"
          onClick={() => onSelect(option)}
        >
          {option}
        </Button>
      ))}
    </div>
  )
}
