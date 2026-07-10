import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';

export const SageTarget = ({ position, onHit, isMoving, targetId, targetRefs }) => {
  const targetRef = useRef();
  const [isHit, setIsHit] = useState(false);
  const basePosition = position;

  useEffect(() => {
    if (targetRef.current && targetId) {
      targetRef.current.userData.targetId = targetId;
      if (targetRefs) {
        targetRefs.current[targetId] = targetRef.current;
      }
    }
    return () => {
      if (targetRefs && targetId) {
        targetRefs.current[targetId] = null;
      }
    };
  }, [targetId, targetRefs]);

  useFrame((state) => {
    if (targetRef.current && isMoving) {
      targetRef.current.position.x = basePosition[0] + Math.sin(state.clock.elapsedTime * 1.5) * 4;
      targetRef.current.position.y = basePosition[1];
      targetRef.current.position.z = basePosition[2];
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    setIsHit(true);
    setTimeout(() => {
      setIsHit(false);
    }, 200);
    onHit();
  };

  return (
    <mesh 
      ref={targetRef}
      position={position}
      onClick={handleClick}
    >
      <sphereGeometry args={[0.4, 16, 16]} />
      <meshStandardMaterial 
        color="#00BFFF"
        emissive="#00BFFF"
        emissiveIntensity={0.6}
        roughness={0.1}
        metalness={0.8}
      />
    </mesh>
  );
};