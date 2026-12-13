import { Button } from '../ui/Button'

interface AnswerOptionsProps {
  choices: number[]
  disabled?: boolean
  onSelect: (value: number) => void
}

export function AnswerOptions({ choices, disabled, onSelect }: AnswerOptionsProps) {
  return (
    <div className="font-mono mx-auto grid w-full max-w-md grid-cols-2 gap-3">
      {choices.map((choice, index) => (
        <Button
          key={`${choice}-${index}`}
          size="lg"
          variant="secondary"
          disabled={disabled}
          className="min-h-14 text-2xl sm:min-h-16 sm:text-3xl"
          onClick={() => onSelect(choice)}
        >
          {choice}
        </Button>
      ))}
    </div>
  )
}
