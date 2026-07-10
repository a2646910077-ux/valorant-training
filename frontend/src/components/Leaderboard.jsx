import { useState, useEffect } from 'react';
import { Trophy, Clock, Target, ArrowLeft, Medal } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { scoreService } from '../services/api';

export const Leaderboard = ({ onBack }) => {
  const { user } = useGame();
  const [leaderboard, setLeaderboard] = useState({
    fixed: [],
    timed: [],
    moving: []
  });
  const [userScores, setUserScores] = useState({
    fixed: null,
    timed: null,
    moving: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const modes = ['fixed', 'timed', 'moving'];
        const newLeaderboard = {};
        
        for (const mode of modes) {
          const data = await scoreService.getLeaderboard(mode, 5);
          newLeaderboard[mode] = data;
        }
        
        setLeaderboard(newLeaderboard);
        
        if (user) {
          const userData = await scoreService.getUserScores(user.id);
          const userBest = {};
          modes.forEach(mode => {
            userBest[mode] = userData.find(s => s.game_mode === mode) || null;
          });
          setUserScores(userBest);
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
        setLoading(false);
      }
    };
    
    fetchLeaderboard();
  }, [user]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  const getModeInfo = (mode) => {
    switch (mode) {
      case 'fixed':
        return { name: '固定目标', icon: Target, color: 'text-green-400' };
      case 'timed':
        return { name: '计时挑战', icon: Clock, color: 'text-blue-400' };
      case 'moving':
        return { name: '移动靶', icon: Trophy, color: 'text-orange-400' };
      default:
        return { name: mode, icon: Medal, color: 'text-gray-400' };
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return <span className="text-yellow-400 text-lg">🥇</span>;
      case 2:
        return <span className="text-gray-300 text-lg">🥈</span>;
      case 3:
        return <span className="text-amber-600 text-lg">🥉</span>;
      default:
        return <span className="text-gray-500 text-lg">{rank}</span>;
    }
  };

  const getScoreDisplay = (mode, score) => {
    if (mode === 'timed') {
      return { value: score.targets_hit, label: '命中', color: 'text-green-400' };
    } else {
      return { value: formatTime(score.time_seconds), label: '用时', color: 'text-blue-400' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-valorant-dark">
        <div className="text-valorant-accent text-xl">加载中...</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-valorant-dark">
      <div className="absolute inset-0 bg-gradient-to-br from-valorant-dark via-gray-900 to-valorant-dark" />
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full" style={{
          backgroundImage: 'radial-gradient(circle at 20% 80%, #FF4655 0%, transparent 50%)'
        }} />
      </div>

      <div className="relative z-10 h-full flex flex-col">
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#FF4655]/20 bg-[#0f0f1a]/80 backdrop-blur-sm">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-400 hover:text-valorant-accent transition-colors"
          >
            <ArrowLeft size={20} />
            返回菜单
          </button>
          <h1 className="text-2xl font-bold text-valorant-red" style={{ fontFamily: 'Valorant, sans-serif' }}>
            VALORANT
          </h1>
          <div className="w-24" />
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4" style={{ height: 'calc(100vh - 72px)' }}>
          <h2 className="text-xl text-valorant-accent text-center mb-6 tracking-wide">
            排行榜
          </h2>

          {user && (
            <div className="bg-[#1a1a2e]/90 rounded-xl p-4 mb-6 border border-[#00D4AA]/30">
              <h3 className="text-lg font-bold text-[#00D4AA] mb-4 flex items-center gap-2">
                <Medal size={20} />
                我的最佳成绩
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {['fixed', 'timed', 'moving'].map((mode) => {
                  const info = getModeInfo(mode);
                  const Icon = info.icon;
                  const score = userScores[mode];
                  return (
                    <div key={mode} className="bg-[#0f0f1a] rounded-lg p-3 text-center">
                      <Icon className={`mx-auto mb-2 ${info.color}`} size={20} />
                      <div className="text-sm text-gray-400 mb-1">{info.name}</div>
                      {score ? (
                        <>
                          <div className={`text-lg font-bold ${getScoreDisplay(mode, score).color}`}>
                            {getScoreDisplay(mode, score).value}
                          </div>
                          <div className="text-xs text-gray-500">{getScoreDisplay(mode, score).label}</div>
                        </>
                      ) : (
                        <div className="text-gray-500 text-sm">暂无成绩</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-6 pb-8">
            {['fixed', 'timed', 'moving'].map((mode) => {
              const info = getModeInfo(mode);
              const Icon = info.icon;
              const scores = leaderboard[mode];
              
              return (
                <div key={mode} className="bg-[#1a1a2e]/90 rounded-xl p-4 border border-[#FF4655]/20">
                  <h3 className="text-lg font-bold text-[#FF4655] mb-4 flex items-center gap-2">
                    <Icon size={20} />
                    {info.name} - TOP 5
                  </h3>
                  <div className="space-y-2">
                    {scores.length > 0 ? (
                      scores.map((item) => {
                        const display = getScoreDisplay(mode, item);
                        const isUser = user && item.username === user.username;
                        return (
                          <div
                            key={item.rank}
                            className={`flex items-center justify-between p-2 rounded-lg ${
                              isUser ? 'bg-[#FF4655]/20 border border-[#FF4655]/30' : 'bg-[#0f0f1a]'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-8 text-center">{getRankIcon(item.rank)}</span>
                              <span className={`font-bold ${isUser ? 'text-[#FF4655]' : 'text-white'}`}>
                                {item.username}
                                {isUser && <span className="text-xs text-[#FF4655] ml-1">(我)</span>}
                              </span>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div className={`font-bold ${display.color}`}>{display.value}</div>
                                <div className="text-xs text-gray-500">{display.label}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-yellow-400">{item.score}</div>
                                <div className="text-xs text-gray-500">得分</div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-gray-500 text-center py-4">暂无记录</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};