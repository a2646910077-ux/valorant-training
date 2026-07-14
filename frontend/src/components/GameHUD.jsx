import { useEffect, useRef } from 'react';
import { Clock, Target, Crosshair, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';

export const GameHUD = ({ onEndGame }) => {
  const { gameMode, score, time, targetsHit, totalTargets, accuracy, setTime, updateAccuracy } = useGame();
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTime(prev => prev + 0.1);
    }, 100);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [setTime]);

  useEffect(() => {
    updateAccuracy();
  }, [targetsHit, totalTargets, updateAccuracy]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  const getModeName = () => {
    switch (gameMode) {
      case 'fixed': return '固定目标挑战';
      case 'timed': return '计时挑战';
      case 'moving': return '移动靶模式';
      case 'endless-fixed': return '静态靶无尽模式';
      case 'endless-moving': return '移动靶无尽模式';
      default: return '训练模式';
    }
  };

  return (
    <div className="absolute top-0 left-0 w-full p-4 pointer-events-none">
      <div className="flex justify-between items-start">
        <div className="card pointer-events-auto">
          <div className="text-sm text-gray-400 mb-2">{getModeName()}</div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Trophy className="text-yellow-500" size={20} />
              <span className="text-xl font-bold text-valorant-red">{score}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="text-blue-400" size={20} />
              <span className="text-lg font-mono text-valorant-accent">{formatTime(time)}</span>
            </div>
          </div>
        </div>

        <div className="card pointer-events-auto">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Target className="text-green-400" size={20} />
              <span className="text-lg text-valorant-accent">{targetsHit}/{totalTargets}</span>
            </div>
            <div className="flex items-center gap-2">
              <Crosshair className="text-orange-400" size={20} />
              <span className="text-lg text-valorant-accent">{accuracy}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center">
        <p className="text-gray-400 text-sm">点击鼠标射击</p>
        {gameMode.startsWith('endless') ? (
          <p className="text-gray-500 text-xs">按空格键结算 | 按 ESC 显示鼠标 | 此模式不记录成绩</p>
        ) : (
          <p className="text-gray-500 text-xs">按空格键退出游戏 | 按 ESC 显示鼠标</p>
        )}
      </div>
    </div>
  );
};
