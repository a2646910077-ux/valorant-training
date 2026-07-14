import { useState } from 'react';
import { ArrowLeft, Mouse, Target } from 'lucide-react';
import { useGame } from '../context/GameContext';

export const Settings = () => {
  const { settings, updateSettings, setGameState } = useGame();
  const [localSensitivity, setLocalSensitivity] = useState(() => settings.mouseSensitivity);
  const [localColor, setLocalColor] = useState(() => settings.crosshairColor);
  const [localStyle, setLocalStyle] = useState(() => settings.crosshairStyle);
  const [localSize, setLocalSize] = useState(() => settings.crosshairSize || 4);

  const handleSave = () => {
    updateSettings({
      mouseSensitivity: parseFloat(localSensitivity),
      crosshairColor: localColor,
      crosshairStyle: localStyle,
      crosshairSize: parseInt(localSize),
    });
  };

  const handleReset = () => {
    setLocalSensitivity(1.0);
    setLocalColor('#FFFFFF');
    setLocalStyle('dot');
    setLocalSize(4);
    updateSettings({
      mouseSensitivity: 1.0,
      crosshairColor: '#FFFFFF',
      crosshairStyle: 'dot',
      crosshairSize: 4,
    });
  };

  const crosshairStyleOptions = [
    { value: 'dot', label: '小点', icon: '●' },
    { value: 'cross', label: '十字', icon: '✚' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-valorant-dark relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-valorant-dark via-gray-900 to-valorant-dark" />
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full" style={{
          backgroundImage: 'radial-gradient(circle at 80% 20%, #FF4655 0%, transparent 50%)'
        }} />
      </div>

      <div className="relative z-10 w-full max-w-2xl px-4">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setGameState('menu')}
            className="flex items-center gap-2 text-gray-400 hover:text-valorant-accent transition-colors"
          >
            <ArrowLeft size={20} />
            返回菜单
          </button>
          <h1 className="text-3xl font-bold text-valorant-red" style={{ fontFamily: 'Valorant, sans-serif' }}>
            设置
          </h1>
          <div className="w-24" />
        </div>

        <div className="card max-h-[75vh] overflow-y-auto">
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-700">
              <Mouse className="text-valorant-accent" size={24} />
              <h2 className="text-xl font-bold text-white">鼠标设置</h2>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-gray-400 mb-2">
                  鼠标灵敏度
                  <span className="text-valorant-accent ml-2">{localSensitivity.toFixed(2)}x</span>
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0.01"
                    max="10"
                    step="0.01"
                    value={localSensitivity}
                    onChange={(e) => setLocalSensitivity(parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <input
                    type="number"
                    min="0.01"
                    max="10"
                    step="0.01"
                    value={localSensitivity}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value);
                      if (!isNaN(value) && value >= 0.01 && value <= 10) {
                        setLocalSensitivity(value);
                      }
                    }}
                    className="input-field w-24 text-center"
                  />
                </div>
                <p className="text-gray-500 text-sm mt-2">
                  调整鼠标移动速度的倍数，范围 0.01x - 10x
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-700">
              <Target className="text-valorant-accent" size={24} />
              <h2 className="text-xl font-bold text-white">准星设置</h2>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-gray-400 mb-2">准星颜色</label>
                <div className="flex items-center gap-4">
                  <input
                    type="color"
                    value={localColor}
                    onChange={(e) => setLocalColor(e.target.value)}
                    className="w-12 h-12 rounded-lg cursor-pointer border-2 border-gray-600"
                  />
                  <input
                    type="text"
                    value={localColor}
                    onChange={(e) => setLocalColor(e.target.value)}
                    className="input-field flex-1"
                    placeholder="#FFFFFF"
                  />
                  <div className="flex gap-2">
                    {['#FFFFFF', '#FF4655', '#00BFFF', '#00FF00', '#FFFF00', '#FF00FF'].map((color) => (
                      <button
                        key={color}
                        onClick={() => setLocalColor(color)}
                        className="w-8 h-8 rounded-lg border-2 transition-transform hover:scale-110"
                        style={{ backgroundColor: color, borderColor: localColor === color ? '#FF4655' : 'transparent' }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-2">准星形状</label>
                <div className="flex gap-4">
                  {crosshairStyleOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setLocalStyle(option.value)}
                      className={`flex-1 py-4 rounded-lg border-2 transition-all ${
                        localStyle === option.value
                          ? 'border-valorant-red bg-valorant-red/20'
                          : 'border-gray-600 hover:border-gray-500 bg-gray-800/50'
                      }`}
                    >
                      <div className="text-3xl mb-2" style={{ color: localColor }}>
                        {option.icon}
                      </div>
                      <div className="text-white font-medium">{option.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-2">
                  准星大小
                  <span className="text-valorant-accent ml-2">{localSize}px</span>
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="2"
                    max="20"
                    step="1"
                    value={localSize}
                    onChange={(e) => setLocalSize(parseInt(e.target.value))}
                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <input
                    type="number"
                    min="2"
                    max="20"
                    value={localSize}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      if (!isNaN(value) && value >= 2 && value <= 20) {
                        setLocalSize(value);
                      }
                    }}
                    className="input-field w-24 text-center"
                  />
                </div>
                <p className="text-gray-500 text-sm mt-2">
                  调整准星的大小，范围 2px - 20px
                </p>
              </div>

              <div className="flex items-center justify-center gap-4 pt-4">
                <button
                  onClick={() => setGameState('menu')}
                  className="btn-secondary px-8"
                >
                  取消
                </button>
                <button
                  onClick={handleReset}
                  className="btn-secondary px-8"
                >
                  重置
                </button>
                <button
                  onClick={handleSave}
                  className="btn-primary px-8"
                >
                  保存设置
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};