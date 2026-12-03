import { Button } from './Button'

interface ExitGameButtonProps {
  onExit: () => void
  disabled?: boolean
}

export function ExitGameButton({ onExit, disabled }: ExitGameButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onExit}
      disabled={disabled}
      aria-label="Uložit a ukončit hru"
      title="Uložit a ukončit hru"
      className="min-w-12"
    >
      🚪
    </Button>
  )
}
