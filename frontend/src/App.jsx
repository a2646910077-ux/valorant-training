import { useEffect, useCallback, useRef } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { MainMenu } from './components/MainMenu';
import { GameScene } from './game/GameScene';
import { GameHUD } from './components/GameHUD';
import { GameResult } from './components/GameResult';
import { Leaderboard } from './components/Leaderboard';
import { AudioManager } from './game/AudioManager';

const GameContent = () => {
  const { 
    gameState, 
    gameMode, 
    updateScore, 
    recordHit, 
    recordMiss,
    resetGame,
    endGame,
    setTime,
    setGameState
  } = useGame();

  const handleHit = useCallback(() => {
    updateScore(100);
    recordHit();
  }, [updateScore, recordHit]);

  const handleMiss = useCallback(() => {
    recordMiss();
  }, [recordMiss]);

  const handleGameEnd = useCallback(() => {
    endGame();
  }, [endGame]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Escape') {
        if (gameState === 'playing') {
          const canvas = document.querySelector('canvas');
          if (canvas) {
            canvas.requestPointerLock = canvas.requestPointerLock || canvas.webkitRequestPointerLock;
            document.exitPointerLock = document.exitPointerLock || document.webkitExitPointerLock;
            document.exitPointerLock();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  if (gameState === 'menu') {
    return (
      <>
        <MainMenu />
        <AudioManager gameState={gameState} />
      </>
    );
  }

  if (gameState === 'leaderboard') {
    return <Leaderboard onBack={() => setGameState('menu')} />;
  }

  if (gameState === 'result') {
    return <GameResult />;
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      <GameScene onHit={handleHit} onMiss={handleMiss} gameMode={gameMode} onGameEnd={handleGameEnd} setTime={setTime} />
      <GameHUD />
      <AudioManager gameState={gameState} />
    </div>
  );
};

function App() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}

export default App;