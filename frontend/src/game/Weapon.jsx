import { useState, useRef, useEffect, useCallback } from 'react';

export const Weapon = ({ onShoot }) => {
  const [recoil, setRecoil] = useState(0);
  const [opacity, setOpacity] = useState(1);
  const weaponRef = useRef();

  const handleShoot = useCallback(() => {
    setRecoil(-15);
    setOpacity(0.7);
    setTimeout(() => {
      setRecoil(0);
    }, 50);
    setTimeout(() => {
      setOpacity(1);
    }, 100);
    onShoot();
  }, [onShoot]);

  useEffect(() => {
    const handleClick = (e) => {
      if (e.button === 0) {
        handleShoot();
      }
    };
    
    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleShoot();
      }
    };

    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleShoot]);

  return (
    <div 
      ref={weaponRef}
      style={{
        position: 'absolute',
        bottom: '0',
        right: '0',
        width: '900px',
        height: 'auto',
        transform: 'translateY(' + recoil + 'px)',
        opacity: opacity,
        transition: 'transform 0.05s ease-out, opacity 0.1s',
        pointerEvents: 'none',
        zIndex: 50,
        imageRendering: 'auto',
      }}
    >
      <img 
        src="/assets/weapon.png" 
        alt="Weapon"
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          backgroundColor: 'transparent',
          filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5))',
        }}
      />
    </div>
  );
};
