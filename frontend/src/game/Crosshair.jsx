import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';

export const Crosshair = ({ hit }) => {
  const { settings } = useGame();
  const [isHit, setIsHit] = useState(false);

  useEffect(() => {
    if (hit) {
      setIsHit(true);
      const timer = setTimeout(() => setIsHit(false), 300);
      return () => clearTimeout(timer);
    }
  }, [hit]);

  const renderCrosshair = () => {
    const { crosshairColor, crosshairStyle, crosshairSize } = settings;
    const size = crosshairSize || 4;
    
    if (crosshairStyle === 'cross') {
      const crossSize = size * 6;
      const lineWidth = Math.max(1, Math.floor(size / 4));
      
      return (
        <div className='relative' style={{ width: `${crossSize}px`, height: `${crossSize}px` }}>
          <div 
            className='absolute top-1/2 left-0 w-full transform -translate-y-1/2'
            style={{ backgroundColor: crosshairColor, height: `${lineWidth}px` }}
          />
          <div 
            className='absolute top-0 left-1/2 h-full transform -translate-x-1/2'
            style={{ backgroundColor: crosshairColor, width: `${lineWidth}px` }}
          />
        </div>
      );
    }

    return (
      <div className='relative'>
        <div 
          className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-transform ${isHit ? 'scale-150' : 'scale-100'}`}
          style={{ 
            width: `${size}px`, 
            height: `${size}px`, 
            backgroundColor: crosshairColor, 
            borderRadius: '50%',
          }}
        />
      </div>
    );
  };

  return (
    <div className='crosshair'>
      {renderCrosshair()}
    </div>
  );
};