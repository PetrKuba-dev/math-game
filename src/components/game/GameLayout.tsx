import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { ComparisonSign, GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { getTotalProgress } from '../../game/stickers/collection'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { AlbumButton } from '../stickers/AlbumButton'
import { PinnedSticker } from '../stickers/PinnedSticker'
import { ExitGameButton } from '../ui/ExitGameButton'
import { SoundToggle } from '../ui/SoundToggle'
import { CoinWallet } from '../coins/CoinWallet'
import { BoostBar } from './BoostBar'
import { FeedbackOverlay } from './FeedbackOverlay'
import { HeartsDisplay } from './HeartsDisplay'
import { InventoryDrawer } from './InventoryDrawer'
import { InventoryPanel } from './InventoryPanel'
import { LevelProgress } from './LevelProgress'
import { MathTask } from './MathTask'
import { BossPanel } from '../boss/BossPanel'
import { getBoss } from '../../game/boss/bossConfig'

interface GameLayoutProps {
  state: GameState
  albumOpen: boolean
  /** Reads the boost countdown (kept outside React state). */
  getBoostRemainingMs: () => number
  onAnswer: (value: number | ComparisonSign | string) => void
  onUseItem: (id: InventoryItemId) => void
  onToggleSound: () => void
  onExitGame: () => void
  onOpenAlbum: () => void
}

export function GameLayout({
  state,
  albumOpen,
  getBoostRemainingMs,
  onAnswer,
  onUseItem,
  onToggleSound,
  onExitGame,
  onOpenAlbum,
}: GameLayoutProps) {
  const [inventoryOpen, setInventoryOpen] = useState(false)
  const isLg = useMediaQuery('(min-width: 1024px)')
  const progress = getTotalProgress(state.collection)

  useEffect(() => {
    if (state.phase === 'feedback') setInventoryOpen(false)
  }, [state.phase])

  // Subtle screen shake when a heart is lost.
  // WAAPI runs the transform on the compositor, off the main thread.
  const rootRef = useRef<HTMLDivElement>(null)
  const prevHearts = useRef(state.hearts)
  useEffect(() => {
    if (
      state.hearts < prevHearts.current &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      rootRef.current?.animate(
        [0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translate3d(${x}px,0,0)` })),
        { duration: 350, easing: 'ease-out' },
      )
    }
    prevHearts.current = state.hearts
  }, [state.hearts])

  if (!state.task && state.phase === 'playing') return null

  const boostActive = state.boostActive
  const boss = state.boss

  return (
    <>
    {boss && (
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="boss-backdrop pointer-events-none fixed inset-0 -z-10"
      />
    )}
    <div
      ref={rootRef}
      className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-6 p-4 pb-24 sm:gap-4 sm:p-6 lg:pb-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-gl font-bold text-arcade-yellow sm:text-3xl text-center">
          POČÍTÁNÍ <br />
          <span className="text-lg text-arcade-red -mt-1 block">
            pro Rozárku
            <span className="text-arcade-red text-lg">!</span>
          </span>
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
        <div className="hidden lg:block lg:w-24" aria-hidden />
      </div>

      <div
        className={[
          'grid min-h-0 flex-1 grid-cols-1 gap-4',
          boss ? 'lg:grid-cols-[14rem_1fr_14rem]' : 'lg:grid-cols-[1fr_14rem]',
        ].join(' ')}
      >
        {boss && <BossPanel key={boss.id} boss={boss} />}
        <section
          className={[
            'relative flex min-h-0 flex-col justify-between rounded-3xl bg-white/10 p-4 pb-8 sm:min-h-[28rem] sm:p-5 sm:pb-9',
            boss ? 'glow-boss' : boostActive ? 'glow-boost' : 'glow-soft',
          ].join(' ')}
        >
          <PinnedSticker stickerId={state.collection.pinnedStickerId} size={boss ? 'sm' : 'md'} />
          {state.task && (
            <MathTask
              task={state.task}
              level={state.level}
              disabled={state.phase !== 'playing' || albumOpen}
              onAnswer={onAnswer}
            />
          )}
          {state.phase === 'feedback' && state.feedback && (
            <FeedbackOverlay
              feedback={state.feedback}
              bossName={boss ? getBoss(boss.id).name : null}
            />
          )}
          <BoostBar active={boostActive} getRemainingMs={getBoostRemainingMs} />
        </section>

        <div className="hidden lg:h-full lg:flex lg:w-56 lg:flex-col lg:gap-4 lg:justify-between">
          <InventoryPanel state={state} onUse={onUseItem} />
          {isLg && <CoinWallet coins={state.coins} variant="column" />}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 lg:hidden">
        <HeartsDisplay hearts={state.hearts} className="flex"/>
        {!isLg && <CoinWallet coins={state.coins} variant="compact" />}
      </div>

      <InventoryDrawer
        state={state}
        open={inventoryOpen}
        onOpenChange={setInventoryOpen}
        onUse={onUseItem}
      />
    </div>
    </>
  )
}
