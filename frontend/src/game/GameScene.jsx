import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SageTarget } from './SageTarget';
import { Weapon } from './Weapon';
import { Crosshair } from './Crosshair';
import { TrainingRange } from './TrainingRange';
import { FPSCounter } from './FPSCounter';
import { KillFeed } from './KillFeed';
import { CameraController } from './CameraController';

const ROOM_SIZE = 20;

const GAME_CONFIG = {
  fixed: { targetCount: 10, timeLimit: null },
  timed: { targetCount: null, timeLimit: 30 },
  moving: { targetCount: 10, timeLimit: null },
  'endless-fixed': { targetCount: null, timeLimit: null },
  'endless-moving': { targetCount: null, timeLimit: null },
};

const SceneContent = ({ targets, onHit, onMiss, gameMode, onTimeUpdate }) => {
  const { gl, camera } = useThree();
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2(0, 0));
  const hitQueue = useRef([]);
  const targetRefs = useRef(new Map());
  const lastTimeUpdate = useRef(0);

  useEffect(() => {
    const handleClick = () => {
      if (document.pointerLockElement !== gl.domElement) return;
      hitQueue.current.push({ type: 'click' });
    };

    gl.domElement.addEventListener('click', handleClick);
    return () => gl.domElement.removeEventListener('click', handleClick);
  }, [gl]);

  useFrame((state) => {
    while (hitQueue.current.length > 0) {
      const event = hitQueue.current.shift();
      if (event.type === 'click') {
        raycaster.current.setFromCamera(mouse.current, camera);
        const targetObjects = Array.from(targetRefs.current.values());
        let hit = false;
        if (targetObjects.length > 0) {
          const intersects = raycaster.current.intersectObjects(targetObjects, false);
          if (intersects.length > 0) {
            const targetObj = intersects[0].object;
            if (targetObj && targetObj.userData.targetId) {
              const targetId = parseInt(targetObj.userData.targetId);
              if (!isNaN(targetId)) {
                onHit(targetId);
                hit = true;
              }
            }
          }
        }
        if (!hit && onMiss) {
          onMiss();
        }
      }
    }

    const now = state.clock.elapsedTime;
    if (now - lastTimeUpdate.current >= 0.1) {
      onTimeUpdate();
      lastTimeUpdate.current = now;
    }
  });

  const registerTarget = useCallback((targetId, obj) => {
    targetRefs.current.set(targetId, obj);
    return () => targetRefs.current.delete(targetId);
  }, []);

  return (
    <group>
      <CameraController />
      
      <TrainingRange />
      
      {targets.map((target) => (
        <SageTarget
          key={target.id}
          position={target.position}
          targetId={target.id}
          isMoving={gameMode === 'moving' || gameMode === 'endless-moving'}
          onMount={registerTarget}
        />
      ))}
    </group>
  );
};

const getRandomPosition = (lastPosition = null) => {
  let x, y, z;
  let attempts = 0;
  const MAX_ATTEMPTS = 100;
  const MIN_DISTANCE = 4;
  
  do {
    z = 2 + Math.random() * (ROOM_SIZE / 2 - 4);
    x = (Math.random() - 0.5) * 12;
    y = 1 + Math.random() * 3;
    attempts++;
  } while (
    attempts < MAX_ATTEMPTS &&
    (Math.abs(x) > 8 || z < 2 ||
      (lastPosition && 
       Math.sqrt(
         Math.pow(x - lastPosition[0], 2) + 
         Math.pow(y - lastPosition[1], 2) + 
         Math.pow(z - lastPosition[2], 2)
       ) < MIN_DISTANCE))
  );
  
  return [x, y, z];
};

export const GameScene = ({ onHit, onMiss, gameMode, onGameEnd, setTime, onExit }) => {
  const [hit, setHit] = useState(false);
  const [killFeedTrigger, setKillFeedTrigger] = useState(0);
  const [targets, setTargets] = useState([]);
  const [timeRemaining, setTimeRemaining] = useState(GAME_CONFIG[gameMode]?.timeLimit || 0);
  const [targetsHitCount, setTargetsHitCount] = useState(0);
  const [lastPosition, setLastPosition] = useState(null);
  const gameStartTime = useRef(Date.now());
  const hitAnimationRef = useRef(false);
  
  const config = useMemo(() => GAME_CONFIG[gameMode] || GAME_CONFIG.fixed, [gameMode]);

  useEffect(() => {
    gameStartTime.current = Date.now();
  }, []);

  useEffect(() => {
    const randomPos = getRandomPosition();
    setLastPosition(randomPos);
    setTargets([{ id: 1, position: randomPos }]);
  }, []);

  useEffect(() => {
    if (config.timeLimit) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 0.1) {
            clearInterval(timer);
            onGameEnd();
            return 0;
          }
          return prev - 0.1;
        });
      }, 100);
      return () => clearInterval(timer);
    }
  }, [config.timeLimit, onGameEnd]);

  const handleTimeUpdate = useCallback(() => {
    const gameTime = (Date.now() - gameStartTime.current) / 1000;
    setTime(gameTime);
  }, [setTime]);

  const spawnNewTarget = useCallback(() => {
    setLastPosition(prevLast => {
      const randomPos = getRandomPosition(prevLast);
      setTargets((prevTargets) => {
        const newId = prevTargets.length > 0 ? Math.max(...prevTargets.map(t => t.id)) + 1 : 1;
        return [{ id: newId, position: randomPos }];
      });
      return randomPos;
    });
  }, []);

  const handleHit = useCallback((targetId) => {
    if (!hitAnimationRef.current) {
      hitAnimationRef.current = true;
      setHit(true);
      setTimeout(() => {
        setHit(false);
        hitAnimationRef.current = false;
      }, 300);
    }
    
    setKillFeedTrigger(prev => prev + 1);
    onHit();
    
    setTargetsHitCount(prev => {
      const newCount = prev + 1;
      if (config.targetCount && newCount >= config.targetCount) {
        setTimeout(() => onGameEnd(), 500);
      } else {
        spawnNewTarget();
      }
      return newCount;
    });
    
    setTargets(prev => prev.filter(t => t.id !== targetId));
  }, [onHit, config.targetCount, onGameEnd, spawnNewTarget]);

  return (
    <>
      <Canvas
        camera={{ position: [0, 1.6, -ROOM_SIZE / 2 + 3], fov: 75 }}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
          version: 2,
        }}
        dpr={1.0}
      >
        <SceneContent 
          targets={targets} 
          onHit={handleHit} 
          onMiss={onMiss}
          gameMode={gameMode}
          onTimeUpdate={handleTimeUpdate}
        />
      </Canvas>
      <FPSCounter />
      <Crosshair hit={hit} />
      <Weapon onExit={onExit} />
      <KillFeed trigger={killFeedTrigger} />
    </>
  );
};