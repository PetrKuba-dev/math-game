import type { ComparisonSign, GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { SoundToggle } from '../ui/SoundToggle'
import { CoinsDisplay } from './CoinsDisplay'
import { FeedbackOverlay } from './FeedbackOverlay'
import { HeartsDisplay } from './HeartsDisplay'
import { InventoryPanel } from './InventoryPanel'
import { LevelProgress } from './LevelProgress'
import { MathTask } from './MathTask'

interface GameLayoutProps {
  state: GameState
  onAnswer: (value: number | ComparisonSign | string) => void
  onUseItem: (id: InventoryItemId) => void
  onToggleSound: () => void
}

export function GameLayout({
  state,
  onAnswer,
  onUseItem,
  onToggleSound,
}: GameLayoutProps) {
  if (!state.task && state.phase === 'playing') return null

  return (
    <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-4 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-arcade-yellow sm:text-2xl">
          Math Survival
        </h1>
        <SoundToggle enabled={state.soundEnabled} onToggle={onToggleSound} />
      </div>

      <LevelProgress level={state.level} />

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[1fr_14rem]">
        <section className="relative flex min-h-[28rem] flex-col justify-between rounded-3xl bg-white/10 p-5 glow-soft">
          {state.task && (
            <MathTask
              task={state.task}
              level={state.level}
              hint={state.shownHint}
              disabled={state.phase !== 'playing'}
              onAnswer={onAnswer}
            />
          )}
          {state.phase === 'feedback' && state.feedback && (
            <FeedbackOverlay feedback={state.feedback} task={state.task} />
          )}
          <div className="mt-6 flex items-center justify-between gap-4">
            <HeartsDisplay hearts={state.hearts} />
            <CoinsDisplay coins={state.coins} />
          </div>
        </section>

        <InventoryPanel state={state} onUse={onUseItem} />
      </div>
    </div>
  )
}
