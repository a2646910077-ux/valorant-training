import { useEffect, useRef } from 'react';

const VOICE_GROUPS = [
  {
    start: [
      '/assets/' + encodeURIComponent('开始语音（献上你的心脏）.mp3'),
      '/assets/' + encodeURIComponent('开始语音（瑟瑟发抖吧）.mp3'),
    ],
    end: [
      '/assets/' + encodeURIComponent('结束语音（不是我自视甚高，而是我本就如此））.mp3'),
      '/assets/' + encodeURIComponent('结束语音（我的心狂跳不止）.mp3'),
    ],
  },
  {
    start: [
      '/assets/' + encodeURIComponent('开始语音（一鼓作气打倒他们）.mp3'),
      '/assets/' + encodeURIComponent('开始语音（是时候把水搅浑了）.mp3'),
    ],
    end: [
      '/assets/' + encodeURIComponent('结束语音（他们是睡着了吗）.mp3'),
      '/assets/' + encodeURIComponent('结束语音（没了我你们怎么办）.mp3'),
    ],
  },
];

export const AudioManager = ({ gameState }) => {
  const menuAudioRef = useRef(null);
  const gameAudioRef = useRef(null);
  const voiceAudioRef = useRef(null);
  const menuPlayingRef = useRef(false);
  const gamePlayingRef = useRef(false);
  const lastGameStateRef = useRef('menu');
  const currentGroupRef = useRef(0);

  const playVoice = (voices) => {
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current = null;
    }
    const randomVoice = voices[Math.floor(Math.random() * voices.length)];
    voiceAudioRef.current = new Audio(randomVoice);
    voiceAudioRef.current.volume = 1.0;
    voiceAudioRef.current.play().catch(err => {
      console.log('Voice play failed:', err);
    });
  };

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
      if (lastGameStateRef.current === 'menu') {
        currentGroupRef.current = Math.floor(Math.random() * VOICE_GROUPS.length);
        playVoice(VOICE_GROUPS[currentGroupRef.current].start);
      }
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
      if (lastGameStateRef.current === 'playing') {
        playVoice(VOICE_GROUPS[currentGroupRef.current].end);
      }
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

    lastGameStateRef.current = gameState;

    return () => {
      menuAudio.pause();
      menuAudio.currentTime = 0;
      gameAudio.pause();
      gameAudio.currentTime = 0;
      if (voiceAudioRef.current) {
        voiceAudioRef.current.pause();
        voiceAudioRef.current = null;
      }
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
