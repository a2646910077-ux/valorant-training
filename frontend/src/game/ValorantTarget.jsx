import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';

const VALORANT_COLORS = {
  dark: '#0F1923',
  accent: '#FF4655',
  cyan: '#00D4AA',
  yellow: '#FFD700',
  white: '#FFFFFF',
  gray: '#334155',
};

export const ValorantTarget = ({ position, onHit, isMoving }) => {
  const targetRef = useRef();
  const [isHit, setIsHit] = useState(false);
  const [scale, setScale] = useState(1);
  const [positionOffset, setPositionOffset] = useState([0, 0, 0]);

  useFrame((state) => {
    if (targetRef.current && isMoving) {
      targetRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.5;
      targetRef.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * 1.5) * 0.3;
      targetRef.current.rotation.y += 0.02;
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    setIsHit(true);
    setScale(1.3);
    setTimeout(() => {
      setIsHit(false);
      setScale(1);
    }, 200);
    onHit();
  };

  return (
    <group position={isMoving ? [position[0], position[1], position[2]] : position} ref={targetRef}>
      <mesh onClick={handleClick} scale={scale}>
        <cylinderGeometry args={[0.6, 0.6, 0.1, 32]} />
        <meshStandardMaterial 
          color={VALORANT_COLORS.dark}
          roughness={0.3}
        />
      </mesh>

      <mesh onClick={handleClick} scale={scale}>
        <circleGeometry args={[0.55, 32]} />
        <meshStandardMaterial 
          color={VALORANT_COLORS.accent}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      <mesh onClick={handleClick} scale={scale}>
        <circleGeometry args={[0.45, 32]} />
        <meshStandardMaterial 
          color={VALORANT_COLORS.white}
          roughness={0.2}
          metalness={0.6}
        />
      </mesh>

      <mesh onClick={handleClick} scale={scale}>
        <circleGeometry args={[0.35, 32]} />
        <meshStandardMaterial 
          color={VALORANT_COLORS.accent}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      <mesh onClick={handleClick} scale={scale}>
        <circleGeometry args={[0.25, 32]} />
        <meshStandardMaterial 
          color={VALORANT_COLORS.white}
          roughness={0.2}
          metalness={0.6}
        />
      </mesh>

      <mesh onClick={handleClick} scale={scale}>
        <circleGeometry args={[0.15, 32]} />
        <meshStandardMaterial 
          color={VALORANT_COLORS.cyan}
          roughness={0.1}
          metalness={0.9}
          emissive={VALORANT_COLORS.cyan}
          emissiveIntensity={0.3}
        />
      </mesh>

      <mesh onClick={handleClick} scale={scale}>
        <circleGeometry args={[0.08, 32]} />
        <meshStandardMaterial 
          color={VALORANT_COLORS.yellow}
          roughness={0.1}
          metalness={0.9}
          emissive={VALORANT_COLORS.yellow}
          emissiveIntensity={0.5}
        />
      </mesh>



      <mesh onClick={handleClick} scale={scale} position={[0, 0, 0.06]}>
        <circleGeometry args={[0.62, 32]} />
        <meshBasicMaterial 
          color={VALORANT_COLORS.accent}
          transparent
          opacity={0.2}
        />
      </mesh>

      <mesh onClick={handleClick} scale={scale} position={[0, 0, 0.07]}>
        <circleGeometry args={[0.65, 32]} />
        <meshBasicMaterial 
          color={VALORANT_COLORS.cyan}
          transparent
          opacity={0.1}
        />
      </mesh>

      {isHit && (
        <mesh scale={scale}>
          <ringGeometry args={[0.7, 1, 32]} />
          <meshBasicMaterial 
            color={VALORANT_COLORS.cyan}
            transparent
            opacity={0.8}
            side={2}
          />
        </mesh>
      )}
    </group>
  );
};
