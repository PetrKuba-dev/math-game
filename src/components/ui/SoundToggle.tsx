import { Button } from './Button'

interface SoundToggleProps {
  enabled: boolean
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'success' | 'dark'
  onToggle: () => void
}

export function SoundToggle({ enabled, variant = 'ghost', onToggle }: SoundToggleProps) {
  return (
    <Button
      variant={variant}
      size="sm"
      onClick={onToggle}
      aria-label={enabled ? 'Vypnout zvuk' : 'Zapnout zvuk'}
      className="min-w-12"
    >
      {enabled ? '🔊' : '🔇'}
    </Button>
  )
}
