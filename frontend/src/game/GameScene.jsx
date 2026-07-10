import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import * as THREE from 'three';
import { SageTarget } from './SageTarget';
import { Weapon } from './Weapon';
import { Crosshair } from './Crosshair';
import { TrainingRange } from './TrainingRange';
import { FPSCounter } from './FPSCounter';
import { KillFeed } from './KillFeed';

const ROOM_SIZE = 20;

const GAME_CONFIG = {
  fixed: { targetCount: 10, timeLimit: null },
  timed: { targetCount: null, timeLimit: 30 },
  moving: { targetCount: 10, timeLimit: null },
};

const CameraController = () => {
  const { camera } = useThree();
  const controlsRef = useRef();

  return (
    <PointerLockControls ref={controlsRef} args={[camera]} />
  );
};

const SceneContent = ({ targets, onHit, gameMode }) => {
  const { gl, camera } = useThree();
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const targetRefs = useRef({});

  useEffect(() => {
    const handleClick = (e) => {
      if (document.pointerLockElement !== gl.domElement) return;
      
      const rect = gl.domElement.getBoundingClientRect();
      mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      
      raycaster.current.setFromCamera(mouse.current, camera);
      
      const meshes = Object.values(targetRefs.current).filter(ref => ref !== null && ref !== undefined);
      
      const intersects = raycaster.current.intersectObjects(meshes, true);
      
      if (intersects.length > 0) {
        let targetObj = intersects[0].object;
        while (targetObj && !targetObj.userData.targetId) {
          targetObj = targetObj.parent;
        }
        if (targetObj && targetObj.userData.targetId) {
          const targetId = parseInt(targetObj.userData.targetId);
          if (!isNaN(targetId)) {
            onHit(targetId);
          }
        }
      }
    };

    gl.domElement.addEventListener('click', handleClick);
    return () => gl.domElement.removeEventListener('click', handleClick);
  }, [targets, onHit, camera, gl]);

  return (
    <group>
      <CameraController />
      
      <TrainingRange />
      
      {targets.map((target) => (
        <SageTarget
          key={target.id}
          position={target.position}
          onHit={() => onHit(target.id)}
          isMoving={gameMode === 'moving'}
          targetId={target.id}
          targetRefs={targetRefs}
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

export const GameScene = ({ onHit, onMiss, gameMode, onGameEnd, setTime }) => {
  const [hit, setHit] = useState(false);
  const [killFeedTrigger, setKillFeedTrigger] = useState(0);
  const [targets, setTargets] = useState([]);
  const [targetIdCounter, setTargetIdCounter] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(GAME_CONFIG[gameMode]?.timeLimit || 0);
  const [targetsHitCount, setTargetsHitCount] = useState(0);
  const [lastPosition, setLastPosition] = useState(null);
  const gameStartTime = useRef(Date.now());
  
  const config = useMemo(() => GAME_CONFIG[gameMode] || GAME_CONFIG.fixed, [gameMode]);

  useEffect(() => {
    gameStartTime.current = Date.now();
    const timer = setInterval(() => {
      const elapsed = (Date.now() - gameStartTime.current) / 1000;
      setTime(elapsed);
    }, 50);
    return () => clearInterval(timer);
  }, [setTime]);

  useEffect(() => {
    const spawnTarget = () => {
      const randomPos = getRandomPosition();
      setLastPosition(randomPos);
      setTargetIdCounter(prev => prev + 1);
      setTargets([{ id: targetIdCounter + 1, position: randomPos }]);
    };
    spawnTarget();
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

  const handleHit = useCallback((targetId) => {
    setHit(true);
    setTimeout(() => setHit(false), 300);
    
    setKillFeedTrigger(prev => prev + 1);
    
    onHit();
    
    setTargetsHitCount(prev => {
      const newCount = prev + 1;
      if (config.targetCount && newCount >= config.targetCount) {
        setTimeout(() => onGameEnd(), 500);
      } else {
        setTimeout(() => {
          const randomPos = getRandomPosition(lastPosition);
          setLastPosition(randomPos);
          setTargetIdCounter(c => c + 1);
          setTargets([{ id: targetIdCounter + 1, position: randomPos }]);
        }, 300);
      }
      return newCount;
    });
    
    setTargets(prev => prev.filter(t => t.id !== targetId));
  }, [onHit, config.targetCount, onGameEnd, targetIdCounter, lastPosition]);

  return (
    <>
      <Canvas
        camera={{ position: [0, 1.6, -ROOM_SIZE / 2 + 3], fov: 75 }}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        dpr={window.devicePixelRatio}
      >
        <SceneContent targets={targets} onHit={handleHit} gameMode={gameMode} />
      </Canvas>
      <FPSCounter />
      <Crosshair hit={hit} />
      <Weapon onShoot={onMiss} />
      <KillFeed trigger={killFeedTrigger} />
    </>
  );
};