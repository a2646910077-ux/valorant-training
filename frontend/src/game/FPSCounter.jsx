import { useRef, useState, useEffect } from 'react';

export const FPSCounter = () => {
  const [fps, setFps] = useState(0);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());

  useEffect(() => {
    const updateFps = () => {
      frameCountRef.current++;
      const currentTime = performance.now();
      
      if (currentTime - lastTimeRef.current >= 1000) {
        setFps(Math.round(frameCountRef.current * 1000 / (currentTime - lastTimeRef.current)));
        frameCountRef.current = 0;
        lastTimeRef.current = currentTime;
      }
      
      requestAnimationFrame(updateFps);
    };

    const animationId = requestAnimationFrame(updateFps);
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div style={{
      position: 'absolute',
      top: '10px',
      left: '10px',
      color: '#00D4AA',
      fontSize: '18px',
      fontWeight: 'bold',
      fontFamily: 'monospace',
      textShadow: '0 0 10px rgba(0, 212, 170, 0.5)',
      pointerEvents: 'none',
      zIndex: 100
    }}>
      {fps} FPS
    </div>
  );
};
