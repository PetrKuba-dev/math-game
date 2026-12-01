import { Button } from '../ui/Button'

interface AnswerOptionsProps {
  choices: number[]
  disabled?: boolean
  onSelect: (value: number) => void
}

export function AnswerOptions({ choices, disabled, onSelect }: AnswerOptionsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 w-full max-w-md mx-auto">
      {choices.map((choice, index) => (
        <Button
          key={`${choice}-${index}`}
          size="lg"
          variant="secondary"
          disabled={disabled}
          className="min-h-16 text-3xl"
          onClick={() => onSelect(choice)}
        >
          {choice}
        </Button>
      ))}
    </div>
  )
}
