import type { StickerEdition } from '../../game/engine/gameTypes'
import { StickerImage } from './StickerImage'

interface EditionCardProps {
  edition: StickerEdition
  owned: number
  total: number
  isPreferred: boolean
  isComplete: boolean
  onOpen: () => void
}

export function EditionCard({
  edition,
  owned,
  total,
  isPreferred,
  isComplete,
  onOpen,
}: EditionCardProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={[
        'relative flex flex-col items-center gap-2 rounded-3xl p-3 text-center transition active:scale-[0.98]',
        isComplete
          ? 'bg-arcade-yellow/20 ring-2 ring-arcade-yellow'
          : 'bg-white/10 hover:bg-white/15',
        isPreferred ? 'ring-2 ring-arcade-cyan' : '',
      ].join(' ')}
    >
      {isPreferred && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-arcade-cyan px-2 py-0.5 text-xs font-bold text-slate-900">
          🔍 Hledám
        </span>
      )}
      {isComplete && (
        <span className="absolute -right-1 -top-1 text-xl" aria-hidden>
          ⭐
        </span>
      )}
      {edition.image && (
        <StickerImage
          src={edition.image}
          alt={edition.name}
          className="size-20 sm:size-24"
        />
      )}
      <div className="min-w-0 w-full">
        <div className="truncate text-sm font-bold sm:text-base">
          {edition.name}
        </div>
        <div className="mt-1 text-sm font-semibold text-arcade-yellow">
          {owned}/{total}
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/30">
          <div
            className={[
              'h-full rounded-full transition-all',
              isComplete ? 'bg-arcade-yellow' : 'bg-arcade-green',
            ].join(' ')}
            style={{ width: `${total === 0 ? 0 : (owned / total) * 100}%` }}
          />
        </div>
      </div>
    </button>
  )
}
