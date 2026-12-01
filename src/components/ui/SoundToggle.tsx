import { Button } from './Button'

interface SoundToggleProps {
  enabled: boolean
  onToggle: () => void
}

export function SoundToggle({ enabled, onToggle }: SoundToggleProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onToggle}
      aria-label={enabled ? 'Vypnout zvuk' : 'Zapnout zvuk'}
      className="min-w-12"
    >
      {enabled ? '🔊' : '🔇'}
    </Button>
  )
}
