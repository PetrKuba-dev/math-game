import { Button } from '../ui/Button'

interface AlbumButtonProps {
  owned: number
  total: number
  onClick: () => void
}

export function AlbumButton({ owned, total, onClick }: AlbumButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      aria-label={`Album samolepek ${owned} z ${total}`}
      className="min-w-12 gap-1 px-3"
    >
      <span aria-hidden>📒</span>
      <span className="tabular-nums text-arcade-yellow">
        {owned}/{total}
      </span>
    </Button>
  )
}
