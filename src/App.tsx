import { MotionConfig } from 'framer-motion'
import { GameLayout } from './components/game/GameLayout'
import { GameOverScreen } from './components/game-over/GameOverScreen'
import { ShopScreen } from './components/shop/ShopScreen'
import { StartScreen } from './components/start/StartScreen'
import type { InventoryItemId } from './game/engine/gameTypes'
import { useGame } from './hooks/useGame'

export default function App() {
  const {
    state,
    startGame,
    answer,
    useHint,
    useSkip,
    usePotion,
    buyItem,
    leaveShop,
    toggleSound,
  } = useGame()

  const onUseItem = (id: InventoryItemId) => {
    if (id === 'hint') useHint()
    else if (id === 'skip') useSkip()
    else usePotion()
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh">
        {state.phase === 'start' && (
          <StartScreen
            bestLevel={state.bestLevel}
            soundEnabled={state.soundEnabled}
            onStart={startGame}
            onToggleSound={toggleSound}
          />
        )}

        {(state.phase === 'playing' || state.phase === 'feedback') && (
          <GameLayout
            state={state}
            onAnswer={answer}
            onUseItem={onUseItem}
            onToggleSound={toggleSound}
          />
        )}

        {state.phase === 'shop' && (
          <ShopScreen
            state={state}
            onBuy={buyItem}
            onUsePotion={usePotion}
            onContinue={leaveShop}
            onToggleSound={toggleSound}
          />
        )}

        {state.phase === 'gameOver' && (
          <GameOverScreen
            state={state}
            onRestart={startGame}
            onToggleSound={toggleSound}
          />
        )}
      </div>
    </MotionConfig>
  )
}
