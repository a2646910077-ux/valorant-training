import { useRef, useEffect, useCallback } from 'react';
import { useGame, SKINS } from '../context/GameContext';

export const Weapon = ({ onShoot, onExit }) => {
  const weaponRef = useRef();
  const targetRecoilRef = useRef(0);
  const currentRecoilRef = useRef(0);
  const targetOpacityRef = useRef(1);
  const currentOpacityRef = useRef(1);
  const animationIdRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const { settings } = useGame();
  
  const currentSkin = SKINS[settings.currentSkin] || SKINS.lotus;

  const animate = useCallback(() => {
    const smoothFactor = 0.3;
    currentRecoilRef.current += (targetRecoilRef.current - currentRecoilRef.current) * smoothFactor;
    currentOpacityRef.current += (targetOpacityRef.current - currentOpacityRef.current) * smoothFactor;
    
    if (weaponRef.current) {
      weaponRef.current.style.transform = `translateY(${currentRecoilRef.current}px)`;
      weaponRef.current.style.opacity = currentOpacityRef.current;
    }
    
    const isStable = Math.abs(currentRecoilRef.current - targetRecoilRef.current) < 0.1 &&
                     Math.abs(currentOpacityRef.current - targetOpacityRef.current) < 0.01;
    
    if (isStable) {
      isAnimatingRef.current = false;
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
    } else {
      animationIdRef.current = requestAnimationFrame(animate);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, []);

  const handleShoot = useCallback(() => {
    targetRecoilRef.current = -15;
    targetOpacityRef.current = 0.7;
    
    if (!isAnimatingRef.current) {
      isAnimatingRef.current = true;
      animationIdRef.current = requestAnimationFrame(animate);
    }
    
    setTimeout(() => {
      targetRecoilRef.current = 0;
      if (!isAnimatingRef.current) {
        isAnimatingRef.current = true;
        animationIdRef.current = requestAnimationFrame(animate);
      }
    }, 50);
    
    setTimeout(() => {
      targetOpacityRef.current = 1;
      if (!isAnimatingRef.current) {
        isAnimatingRef.current = true;
        animationIdRef.current = requestAnimationFrame(animate);
      }
    }, 100);
  }, [animate]);

  useEffect(() => {
    const handleClick = (e) => {
      if (e.button === 0) {
        handleShoot();
      }
    };
    
    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (onExit) {
          onExit();
        }
      }
    };

    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleShoot, onExit]);

  return (
    <div 
      ref={weaponRef}
      style={{
        position: 'absolute',
        bottom: '0',
        right: '0',
        width: '900px',
        height: 'auto',
        transform: 'translateY(0)',
        opacity: 1,
        transition: 'transform 0.05s ease-out, opacity 0.1s',
        pointerEvents: 'none',
        zIndex: 50,
        imageRendering: 'auto',
        willChange: 'transform, opacity',
      }}
    >
      <img 
        src={currentSkin.weaponImage} 
        alt="Weapon"
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          backgroundColor: 'transparent',
          filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5))',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};