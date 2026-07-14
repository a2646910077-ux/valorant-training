import { useGame, SKINS } from '../context/GameContext';
import { ArrowLeft, Check } from 'lucide-react';

export const SkinSelector = () => {
  const { settings, updateSettings, setGameState } = useGame();
  const currentSkin = settings.currentSkin || 'lotus';

  const handleSelectSkin = (skinKey) => {
    updateSettings({ currentSkin: skinKey });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-valorant-dark relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-valorant-dark via-gray-900 to-valorant-dark" />
      
      <button
        onClick={() => setGameState('menu')}
        className="absolute top-6 left-6 flex items-center gap-2 text-gray-400 hover:text-valorant-accent transition-colors"
      >
        <ArrowLeft size={24} />
        返回
      </button>

      <div className="relative z-10 text-center">
        <h1 className="text-4xl font-bold text-valorant-red mb-8 tracking-wider" style={{ fontFamily: 'Valorant, sans-serif' }}>
          更换皮肤
        </h1>

        <div className="grid grid-cols-3 gap-8 max-w-4xl mx-auto">
          {Object.entries(SKINS).map(([key, skin]) => (
            <div
              key={key}
              onClick={() => handleSelectSkin(key)}
              className={`relative p-6 rounded-xl cursor-pointer transition-all duration-300 ${
                currentSkin === key
                  ? 'bg-valorant-red/20 border-2 border-valorant-red scale-105'
                  : 'bg-gray-800/50 border-2 border-transparent hover:border-gray-600 hover:scale-102'
              }`}
            >
              {currentSkin === key && (
                <div className="absolute -top-3 -right-3 w-8 h-8 bg-valorant-red rounded-full flex items-center justify-center">
                  <Check size={16} className="text-white" />
                </div>
              )}

              <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden bg-gray-900 mb-4">
                <img
                  src={skin.weaponImage}
                  alt={skin.name}
                  className="w-full h-full object-contain p-4"
                />
              </div>

              <h3 className="text-xl font-bold text-white mb-2">{skin.name}</h3>
              
              <p className="text-gray-400 text-sm">
                {currentSkin === key ? '当前使用' : '点击选择'}
              </p>
            </div>
          ))}
        </div>

        <p className="text-gray-500 mt-8 text-sm">
          皮肤设置将自动保存，下次登录时生效
        </p>
      </div>
    </div>
  );
};