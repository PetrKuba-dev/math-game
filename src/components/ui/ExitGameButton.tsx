import { Button } from './Button'

interface ExitGameButtonProps {
  onExit: () => void
  disabled?: boolean
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'success' | 'dark'
}

export function ExitGameButton({ onExit, disabled, variant = 'ghost' }: ExitGameButtonProps) {
  return (
    <Button
      variant={variant}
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
