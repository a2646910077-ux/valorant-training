import { useEffect, useState } from 'react';
import { Trophy, Clock, Target, Crosshair, Home } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { scoreService } from '../services/api';

export const GameResult = () => {
  const { gameMode, score, time, targetsHit, totalTargets, accuracy, resetGame, user } = useGame();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const saveScore = async () => {
      if (!user) return;
      if (gameMode.startsWith('endless')) return;
      try {
        await scoreService.submitScore({
          game_mode: gameMode,
          score,
          time_seconds: time,
          targets_hit: targetsHit,
          total_targets: totalTargets,
          accuracy,
        });
        setSaved(true);
      } catch (error) {
        console.error('Save failed:', error);
      }
    };
    saveScore();
  }, [user, gameMode, score, time, targetsHit, totalTargets, accuracy]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  const getMainStat = () => {
    switch (gameMode) {
      case 'timed':
        return { icon: Target, value: targetsHit, label: '命中数', color: 'text-green-400' };
      case 'fixed':
      case 'moving':
        return { icon: Clock, value: formatTime(time), label: '用时', color: 'text-blue-400' };
      default:
        return { icon: Trophy, value: score, label: '得分', color: 'text-yellow-400' };
    }
  };

  const mainStat = getMainStat();
  const MainIcon = mainStat.icon;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#0f0f1a] z-50">
      <div className="w-full max-w-sm mx-4">
        <h1 className="text-4xl font-bold text-[#FF4655] text-center mb-1" style={{ fontFamily: 'Valorant, sans-serif' }}>
          VALORANT
        </h1>
        <h2 className="text-xl text-[#00D4AA] text-center mb-4 tracking-wide">
          游戏结束
        </h2>

        <div className="bg-[#1a1a2e]/90 rounded-xl p-5 border border-[#FF4655]/30">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center border-2 border-yellow-400/50">
              <span className="text-2xl font-bold text-yellow-400">S</span>
            </div>
          </div>

          <div className="bg-[#0f0f1a] rounded-lg p-3 mb-3">
            <MainIcon className={`mx-auto mb-1 ${mainStat.color}`} size={24} />
            <div className={`text-xl font-bold ${mainStat.color}`}>{mainStat.value}</div>
            <div className="text-xs text-gray-400">{mainStat.label}</div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-[#0f0f1a] rounded-lg p-2">
              <Trophy className="text-yellow-500 mx-auto mb-1" size={16} />
              <div className="text-lg font-bold text-[#FF4655]">{score}</div>
              <div className="text-xs text-gray-400">得分</div>
            </div>
            <div className="bg-[#0f0f1a] rounded-lg p-2">
              <Clock className="text-blue-400 mx-auto mb-1" size={16} />
              <div className="text-sm font-mono text-[#00D4AA]">{formatTime(time)}</div>
              <div className="text-xs text-gray-400">用时</div>
            </div>
            <div className="bg-[#0f0f1a] rounded-lg p-2">
              <Target className="text-green-400 mx-auto mb-1" size={16} />
              <div className="text-sm font-bold text-[#00D4AA]">{targetsHit}/{totalTargets}</div>
              <div className="text-xs text-gray-400">命中/总射击</div>
            </div>
            <div className="bg-[#0f0f1a] rounded-lg p-2">
              <Crosshair className="text-orange-400 mx-auto mb-1" size={16} />
              <div className="text-sm font-bold text-[#00D4AA]">{accuracy}%</div>
              <div className="text-xs text-gray-400">命中率</div>
            </div>
          </div>

          {saved && (
            <div className="text-green-400 mb-4 text-center text-sm">✓ 成绩已保存</div>
          )}

          <button
            onClick={resetGame}
            className="w-full bg-[#FF4655] hover:bg-[#FF6B7A] text-white font-bold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
            style={{ fontFamily: 'Valorant, sans-serif' }}
          >
            <Home size={18} />
            返回菜单
          </button>
        </div>
      </div>
    </div>
  );
};