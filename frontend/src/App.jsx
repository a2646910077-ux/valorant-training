import { useEffect, useCallback, useRef } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { MainMenu } from './components/MainMenu';
import { GameScene } from './game/GameScene';
import { GameHUD } from './components/GameHUD';
import { GameResult } from './components/GameResult';
import { Leaderboard } from './components/Leaderboard';
import { Settings } from './components/Settings';
import { SkinSelector } from './components/SkinSelector';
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

  const handleExit = useCallback(() => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.requestPointerLock = canvas.requestPointerLock || canvas.webkitRequestPointerLock;
      document.exitPointerLock = document.exitPointerLock || document.webkitExitPointerLock;
      document.exitPointerLock();
    }
    if (gameMode.startsWith('endless')) {
      endGame();
    } else {
      resetGame();
      setGameState('menu');
    }
  }, [resetGame, setGameState, endGame, gameMode]);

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

  return (
    <>
      <AudioManager gameState={gameState} />
      
      {gameState === 'menu' && <MainMenu />}
      
      {gameState === 'leaderboard' && <Leaderboard onBack={() => setGameState('menu')} />}
      
      {gameState === 'settings' && <Settings />}
      
      {gameState === 'skins' && <SkinSelector />}
      
      {gameState === 'result' && <GameResult />}
      
      {gameState === 'playing' && (
        <div className="fixed inset-0 w-full h-full overflow-hidden bg-valorant-dark z-50">
          <GameScene onHit={handleHit} onMiss={handleMiss} gameMode={gameMode} onGameEnd={handleGameEnd} setTime={setTime} onExit={handleExit} />
          <GameHUD />
        </div>
      )}
    </>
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