import { useEffect, useState } from 'react'
import type { ComparisonSign, GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { getTotalProgress } from '../../game/stickers/collection'
import { AlbumButton } from '../stickers/AlbumButton'
import { PinnedSticker } from '../stickers/PinnedSticker'
import { ExitGameButton } from '../ui/ExitGameButton'
import { SoundToggle } from '../ui/SoundToggle'
import { CoinsDisplay } from './CoinsDisplay'
import { FeedbackOverlay } from './FeedbackOverlay'
import { HeartsDisplay } from './HeartsDisplay'
import { InventoryDrawer } from './InventoryDrawer'
import { InventoryPanel } from './InventoryPanel'
import { LevelProgress } from './LevelProgress'
import { MathTask } from './MathTask'

interface GameLayoutProps {
  state: GameState
  albumOpen: boolean
  onAnswer: (value: number | ComparisonSign | string) => void
  onUseItem: (id: InventoryItemId) => void
  onToggleSound: () => void
  onExitGame: () => void
  onOpenAlbum: () => void
}

export function GameLayout({
  state,
  albumOpen,
  onAnswer,
  onUseItem,
  onToggleSound,
  onExitGame,
  onOpenAlbum,
}: GameLayoutProps) {
  const [inventoryOpen, setInventoryOpen] = useState(false)
  const progress = getTotalProgress(state.collection)

  useEffect(() => {
    if (state.phase === 'feedback') setInventoryOpen(false)
  }, [state.phase])

  if (!state.task && state.phase === 'playing') return null

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-3 p-4 pb-24 sm:gap-4 sm:p-6 lg:pb-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-arcade-yellow sm:text-2xl">
          Math Survival
        </h1>
        <div className="flex items-center gap-2">
          <AlbumButton
            owned={progress.owned}
            total={progress.total}
            onClick={onOpenAlbum}
          />
          <SoundToggle enabled={state.soundEnabled} onToggle={onToggleSound} />
          <ExitGameButton onExit={onExitGame} />
        </div>
      </div>

      <div className="items-center justify-center lg:justify-between gap-3 flex flex-row ">
        <HeartsDisplay hearts={state.hearts} className="hidden lg:flex"/>
        <LevelProgress level={state.level} />
        <CoinsDisplay coins={state.coins} className="hidden lg:flex"/>
      </div>

      <div className="grid min-h-0 flex-1   grid-cols-1 gap-4 lg:grid-cols-[1fr_14rem]">
        <section className="relative flex min-h-0 flex-col justify-between rounded-3xl bg-white/10 p-4 glow-soft sm:min-h-[28rem] sm:p-5">
          <PinnedSticker stickerId={state.collection.pinnedStickerId} />
          {state.task && (
            <MathTask
              task={state.task}
              level={state.level}
              hint={state.shownHint}
              disabled={state.phase !== 'playing' || albumOpen}
              onAnswer={onAnswer}
            />
          )}
          {state.phase === 'feedback' && state.feedback && (
            <FeedbackOverlay feedback={state.feedback} />
          )}
        </section>

        <InventoryPanel state={state} onUse={onUseItem} />
      </div>

      <div className="items-center justify-between gap-3 flex">
        <HeartsDisplay hearts={state.hearts} className="flex lg:hidden"/>
        <CoinsDisplay coins={state.coins} className="flex lg:hidden"/>
      </div>

      <InventoryDrawer
        state={state}
        open={inventoryOpen}
        onOpenChange={setInventoryOpen}
        onUse={onUseItem}
      />
    </div>
  )
}
