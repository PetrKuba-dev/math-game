import type { CollectionState } from '../../game/engine/gameTypes'
import {
  getEditionProgress,
  isEditionComplete,
} from '../../game/stickers/collection'
import { BOSS_EDITION_ID, EDITIONS } from '../../game/stickers/stickerCatalog'

interface EditionTabsProps {
  visiblePages: number[]
  collection: CollectionState
  onSelect: (page: number) => void
}

export function EditionTabs({
  visiblePages,
  collection,
  onSelect,
}: EditionTabsProps) {
  return (
    <nav
      aria-label="Edice v albu"
      className="flex flex-col justify-center gap-[3px] py-3"
    >
      {EDITIONS.map((edition, page) => {
        const active = visiblePages.includes(page)
        const progress = getEditionProgress(collection, edition.id)
        const complete = isEditionComplete(collection, edition.id)
        const preferred = collection.preferredEditionId === edition.id

        return (
          <button
            key={edition.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            aria-label={`${edition.name}, ${progress.owned} z ${progress.total}${preferred ? ', hledáš' : ''}${complete ? ', dokončeno' : ''}`}
            title={edition.name}
            onClick={() => onSelect(page)}
            className={[
              'cursor-pointer relative flex min-h-8 flex-1 items-center justify-center rounded-r-lg text-base shadow-md transition-all duration-200 sm:text-lg',
              active
                ? 'w-11 brightness-110 sm:w-12'
                : 'w-8 brightness-75 hover:w-10 hover:brightness-95 sm:w-10',
            ].join(' ')}
            style={{
              background: edition.id === BOSS_EDITION_ID 
                ? 'linear-gradient(90deg,rgba(237, 230, 12, 1) 0%, rgba(237, 38, 12, 1) 25%, rgba(66, 16, 230, 1) 56%, rgba(32, 160, 214, 1) 72%, rgba(32, 214, 59, 1) 100%)' 
                : `linear-gradient(90deg, ${edition.color} 0%, ${edition.color} 60%, ${edition.accent} 140%)`,
              boxShadow: active
                ? `0 0 0 2px rgba(255, 255, 255, 0.85), 0 4px 10px rgba(0, 0, 0, 0.4)`
                : undefined,
            }}
          >
            <span aria-hidden className="drop-shadow text-2xl">
              {edition.icon}
            </span>
            {(preferred || complete) && (
              <span
                aria-hidden
                className={[
                  'absolute -right-1.5 -top-1 flex size-4 items-center justify-center rounded-full text-[9px] shadow',
                  complete ? 'bg-arcade-yellow' : 'bg-arcade-cyan',
                ].join(' ')}
              >
                {complete ? '⭐' : '🔍'}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
