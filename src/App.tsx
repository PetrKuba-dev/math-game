import { MotionConfig } from 'framer-motion'
import { useCallback, useRef, useState } from 'react'
import { BossChoiceScreen } from './components/boss/BossChoiceScreen'
import { ChestReveal } from './components/boss/ChestReveal'
import { GameLayout } from './components/game/GameLayout'
import { GameOverScreen } from './components/game-over/GameOverScreen'
import { ShopScreen } from './components/shop/ShopScreen'
import { StartScreen } from './components/start/StartScreen'
import { AlbumOverlay } from './components/stickers/AlbumOverlay'
import { StickerRevealLayer } from './components/stickers/StickerRevealLayer'
import type { InventoryItemId } from './game/engine/gameTypes'
import { HeartsPulse } from './components/ui/HeartsPulse'
import { getBoss } from './game/boss/bossConfig'
import { getSticker } from './game/stickers/stickerCatalog'
import { useGame } from './hooks/useGame'

export default function App() {
  const [albumOpen, setAlbumOpen] = useState(false)

  const {
    state,
    startGame,
    continueGame,
    exitGame,
    savedLevel,
    answer,
    useHint: applyHint,
    useSkip: applySkip,
    usePotion: applyPotion,
    useBoost: applyBoost,
    buyItem,
    buySticker,
    dismissStickerReveal,
    pinSticker,
    setPreferredEdition,
    leaveShop,
    startBoss,
    skipBoss,
    claimChest,
    toggleSound,
    getBoostRemainingMs,
  } = useGame({ paused: albumOpen })
  const [albumInitialEditionId, setAlbumInitialEditionId] = useState<
    string | null
  >(null)
  const [hiddenStickerId, setHiddenStickerId] = useState<string | null>(null)
  const [celebratingEditionId, setCelebratingEditionId] = useState<
    string | null
  >(null)
  const slotRefs = useRef(new Map<string, HTMLDivElement>())

  const openAlbum = useCallback((editionId: string | null = null) => {
    setAlbumInitialEditionId(editionId)
    setAlbumOpen(true)
  }, [])

  const closeAlbum = useCallback(() => {
    setAlbumOpen(false)
    setAlbumInitialEditionId(null)
  }, [])

  const registerSlotRef = useCallback(
    (stickerId: string, el: HTMLDivElement | null) => {
      if (el) slotRefs.current.set(stickerId, el)
      else slotRefs.current.delete(stickerId)
    },
    [],
  )

  const getSlotRect = useCallback((stickerId: string) => {
    const el = slotRefs.current.get(stickerId)
    return el ? el.getBoundingClientRect() : null
  }, [])

  const handleBuySticker = useCallback(
    (stickerId: string) => {
      const sticker = getSticker(stickerId)
      if (!sticker) return
      if (state.phase !== 'shop') return
      if (state.stickerReveal !== null) return
      if (!state.shopOffer.includes(stickerId)) return
      if (state.collection.ownedStickerIds.includes(stickerId)) return
      if (state.coins < sticker.price) return
      buySticker(stickerId)
    },
    [
      buySticker,
      state.phase,
      state.stickerReveal,
      state.shopOffer,
      state.collection.ownedStickerIds,
      state.coins,
    ],
  )

  const handleAddStickerToAlbum = useCallback(
    (editionId: string) => {
      openAlbum(editionId)
    },
    [openAlbum],
  )

  const onUseItem = (id: InventoryItemId) => {
    if (id === 'hint') applyHint()
    else if (id === 'skip') applySkip()
    else if (id === 'potion') applyPotion()
    else if (id === 'boost') applyBoost()
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh">
        {state.phase === 'start' && (
          <StartScreen
            bestLevel={state.bestLevel}
            soundEnabled={state.soundEnabled}
            collection={state.collection}
            savedLevel={savedLevel}
            onStart={startGame}
            onContinue={continueGame}
            onToggleSound={toggleSound}
            onOpenAlbum={() => openAlbum()}
          />
        )}

        {state.phase === 'bossChoice' && (
          <BossChoiceScreen
            state={state}
            onFight={startBoss}
            onSkip={skipBoss}
            onToggleSound={toggleSound}
            onExitGame={exitGame}
            onOpenAlbum={() => openAlbum()}
          />
        )}

        {state.phase === 'bossReward' && state.chest && state.boss && (
          <ChestReveal
            chest={state.chest}
            bossName={getBoss(state.boss.id).name}
            onClaim={claimChest}
          />
        )}

        {(state.phase === 'playing' || state.phase === 'feedback') && (
          <GameLayout
            state={state}
            albumOpen={albumOpen}
            getBoostRemainingMs={getBoostRemainingMs}
            onAnswer={answer}
            onUseItem={onUseItem}
            onToggleSound={toggleSound}
            onExitGame={exitGame}
            onOpenAlbum={() => openAlbum()}
          />
        )}

        {state.phase === 'shop' && (
          <ShopScreen
            state={state}
            onBuy={buyItem}
            onBuySticker={handleBuySticker}
            onContinue={leaveShop}
            onToggleSound={toggleSound}
            onExitGame={exitGame}
            onOpenAlbum={() => openAlbum()}
          />
        )}

        {state.phase === 'gameOver' && (
          <GameOverScreen
            state={state}
            onRestart={startGame}
            onToggleSound={toggleSound}
            onOpenAlbum={() => openAlbum()}
          />
        )}

        <HeartsPulse hearts={state.hearts} phase={state.phase} />

        <AlbumOverlay
          open={albumOpen}
          initialEditionId={albumInitialEditionId}
          collection={state.collection}
          hiddenStickerId={hiddenStickerId}
          celebratingEditionId={celebratingEditionId}
          onClose={closeAlbum}
          onSetPreferred={setPreferredEdition}
          onPin={pinSticker}
          registerSlotRef={registerSlotRef}
        />

        <StickerRevealLayer
          reveal={state.stickerReveal}
          getSlotRect={getSlotRect}
          onHiddenChange={setHiddenStickerId}
          onCelebratingChange={setCelebratingEditionId}
          onAddToAlbum={handleAddStickerToAlbum}
          onComplete={dismissStickerReveal}
        />
      </div>
    </MotionConfig>
  )
}
