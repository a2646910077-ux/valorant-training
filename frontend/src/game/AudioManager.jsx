import { useEffect, useRef } from 'react';

export const AudioManager = ({ gameState }) => {
  const menuAudioRef = useRef(null);
  const gameAudioRef = useRef(null);
  const menuPlayingRef = useRef(false);
  const gamePlayingRef = useRef(false);

  useEffect(() => {
    if (!menuAudioRef.current) {
      menuAudioRef.current = new Audio('/assets/bgm.ogg');
      menuAudioRef.current.loop = true;
      menuAudioRef.current.volume = 0.3;
    }

    if (!gameAudioRef.current) {
      gameAudioRef.current = new Audio('/assets/game-bgm.ogg');
      gameAudioRef.current.loop = true;
      gameAudioRef.current.volume = 0.2;
    }

    const menuAudio = menuAudioRef.current;
    const gameAudio = gameAudioRef.current;

    if (gameState === 'menu') {
      if (!menuPlayingRef.current) {
        menuAudio.play().then(() => {
          menuPlayingRef.current = true;
        }).catch(err => {
          console.log('Menu audio play failed:', err);
        });
      }
      if (gamePlayingRef.current) {
        gameAudio.pause();
        gameAudio.currentTime = 0;
        gamePlayingRef.current = false;
      }
    }

    if (gameState === 'playing') {
      if (!gamePlayingRef.current) {
        gameAudio.play().then(() => {
          gamePlayingRef.current = true;
        }).catch(err => {
          console.log('Game audio play failed:', err);
        });
      }
      if (menuPlayingRef.current) {
        menuAudio.pause();
        menuAudio.currentTime = 0;
        menuPlayingRef.current = false;
      }
    }

    if (gameState === 'result') {
      if (menuPlayingRef.current) {
        menuAudio.pause();
        menuAudio.currentTime = 0;
        menuPlayingRef.current = false;
      }
      if (gamePlayingRef.current) {
        gameAudio.pause();
        gameAudio.currentTime = 0;
        gamePlayingRef.current = false;
      }
    }

    return () => {
      menuAudio.pause();
      menuAudio.currentTime = 0;
      gameAudio.pause();
      gameAudio.currentTime = 0;
    };
  }, [gameState]);

  useEffect(() => {
    const handleUserInteraction = () => {
      if (gameState === 'menu' && !menuPlayingRef.current && menuAudioRef.current) {
        menuAudioRef.current.play().then(() => {
          menuPlayingRef.current = true;
        }).catch(err => {
          console.log('Menu audio play failed:', err);
        });
      }
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };

    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('keydown', handleUserInteraction);

    return () => {
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };
  }, [gameState]);

  return null;
};
