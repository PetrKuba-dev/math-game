import { Button } from '../ui/Button'

interface AlbumButtonProps {
  owned: number
  total: number
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'success' | 'dark'
  onClick: () => void
}

export function AlbumButton({ owned, total, variant = 'ghost', onClick }: AlbumButtonProps) {
  return (
    <Button
      variant={variant}
      size="sm"
      onClick={onClick}
      aria-label={`Album samolepek ${owned} z ${total}`}
    >
      <span aria-hidden>📒</span>
      <span className="tabular-nums text-arcade-yellow">
        {owned}/{total}
      </span>
    </Button>
  )
}
